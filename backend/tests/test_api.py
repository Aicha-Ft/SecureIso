import io

API = "/api/v1"
PDF = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF"


def pdf(name="politique.pdf"):
    return ("files", (name, io.BytesIO(PDF), "application/pdf"))


def new_evaluation(client, headers, files=1):
    data = {"company_name": "Acme", "sector": "Industrie", "contact_email": "contact@acme.tn", "description": "Test"}
    r = client.post(f"{API}/evaluations", data=data, files=[pdf(f"doc{i}.pdf") for i in range(files)], headers=headers)
    assert r.status_code == 201, r.text
    return r.json()


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_auth_flow(client):
    r = client.post(f"{API}/auth/signup", json={"full_name": "Nouvelle Entreprise", "email": "new@co.tn",
                                                "password": "secret1", "role": "company", "company_name": "NewCo"})
    assert r.status_code == 201 and r.json()["user"]["role"] == "company"
    assert client.post(f"{API}/auth/signup", json={"full_name": "Dup", "email": "new@co.tn", "password": "secret1",
                                                   "company_name": "X"}).status_code == 409
    # impossible de s'inscrire admin
    assert client.post(f"{API}/auth/signup", json={"full_name": "Evil", "email": "e@e.tn", "password": "secret1",
                                                   "role": "admin"}).status_code == 422
    # entreprise sans nom d'entreprise
    assert client.post(f"{API}/auth/signup", json={"full_name": "NoName", "email": "n@e.tn",
                                                   "password": "secret1", "role": "company"}).status_code == 422
    assert client.post(f"{API}/auth/login", json={"email": "new@co.tn", "password": "bad"}).status_code == 401
    token = r.json()["access_token"]
    me = client.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.json()["email"] == "new@co.tn"
    assert client.get(f"{API}/auth/me").status_code == 401


def test_full_cycle(client, company, evaluator):
    ev = new_evaluation(client, company, files=2)
    eid = ev["id"]
    assert ev["status"] == "pending" and ev["files_count"] == 2 and ev["report"] is None

    # l'entreprise ne peut pas lancer l'analyse
    assert client.post(f"{API}/evaluations/{eid}/analyze", headers=company).status_code == 403

    r = client.post(f"{API}/evaluations/{eid}/analyze", headers=evaluator)
    assert r.status_code == 202 and r.json()["status"] == "in_progress"

    # (la tâche de fond s'exécute avant le retour du TestClient)
    det = client.get(f"{API}/evaluations/{eid}", headers=evaluator).json()
    assert det["status"] == "analyzed"
    assert det["analysis"]["status"] == "completed" and det["analysis"]["progress"] == 100
    assert det["report"]["score"] >= 0 and len(det["report"]["gaps"]) == 15
    first_gap = det["report"]["gaps"][0]
    assert first_gap["status"] in {"covered", "partial", "missing"} and first_gap["requirement_title"]

    # validation humaine : l'entreprise ne voit pas encore le rapport
    mine = client.get(f"{API}/evaluations/{eid}", headers=company).json()
    assert mine["status"] == "analyzed" and mine["report"] is None

    assert client.post(f"{API}/evaluations/{eid}/validate", headers=company).status_code == 403
    assert client.post(f"{API}/evaluations/{eid}/validate", headers=evaluator, json={"comment": "OK"}).status_code == 200
    mine = client.get(f"{API}/evaluations/{eid}", headers=company).json()
    assert mine["status"] == "validated" and mine["report"]["recommendations"] is not None

    # on ne peut plus relancer / valider
    assert client.post(f"{API}/evaluations/{eid}/analyze", headers=evaluator).status_code == 409
    assert client.post(f"{API}/evaluations/{eid}/validate", headers=evaluator).status_code == 409


def test_request_more_cycle(client, company, evaluator):
    eid = new_evaluation(client, company)["id"]
    r = client.post(f"{API}/evaluations/{eid}/request-more", headers=evaluator, json={"message": "Merci d'ajouter la SoA"})
    assert r.status_code == 200 and r.json()["status"] == "needs_more_info"
    mine = client.get(f"{API}/evaluations/{eid}", headers=company).json()
    assert mine["review_note"] == "Merci d'ajouter la SoA"
    added = client.post(f"{API}/evaluations/{eid}/files", files=[pdf("soa.pdf")], headers=company).json()
    assert added["status"] == "pending" and added["files_count"] == 2
    assert client.post(f"{API}/evaluations/{eid}/analyze", headers=evaluator).status_code == 202
    assert client.get(f"{API}/evaluations/{eid}", headers=evaluator).json()["status"] == "analyzed"
    # 2e analyse conservée
    assert client.post(f"{API}/evaluations/{eid}/analyze", headers=evaluator).status_code == 202


def test_reject(client, company, evaluator):
    eid = new_evaluation(client, company)["id"]
    r = client.post(f"{API}/evaluations/{eid}/reject", headers=evaluator, json={"comment": "Hors périmètre"})
    assert r.json()["status"] == "rejected"


def test_upload_validation(client, company):
    data = {"company_name": "Acme", "sector": "IT", "contact_email": "a@b.tn"}
    bad = ("files", ("fake.pdf", io.BytesIO(b"not a pdf"), "application/pdf"))
    assert client.post(f"{API}/evaluations", data=data, files=[bad], headers=company).status_code == 400
    assert client.post(f"{API}/evaluations", data={**data, "contact_email": "oops"}, headers=company).status_code == 422
    # dossier sans document : autorisé (l'absence sera un écart)
    assert client.post(f"{API}/evaluations", data=data, headers=company).status_code == 201


def test_access_control(client, company, evaluator, admin):
    eid = new_evaluation(client, company)["id"]
    other = client.post(f"{API}/auth/signup", json={"full_name": "Autre", "email": "other@co.tn",
                                                    "password": "secret1", "company_name": "Other"}).json()
    other_h = {"Authorization": f"Bearer {other['access_token']}"}
    assert client.get(f"{API}/evaluations/{eid}", headers=other_h).status_code == 404
    assert client.get(f"{API}/evaluations", headers=other_h).json() == []
    assert client.get(f"{API}/evaluations", headers=evaluator).status_code == 200
    # evaluateur ne peut pas créer de demande
    data = {"company_name": "X", "sector": "IT", "contact_email": "a@b.tn"}
    assert client.post(f"{API}/evaluations", data=data, headers=evaluator).status_code == 403

    # téléchargement : propriétaire et évaluateur oui, autre entreprise non
    fid = client.get(f"{API}/evaluations/{eid}", headers=company).json()["files"][0]["id"]
    ok = client.get(f"{API}/evaluations/{eid}/files/{fid}/download", headers=evaluator)
    assert ok.status_code == 200 and ok.content.startswith(b"%PDF")
    assert client.get(f"{API}/evaluations/{eid}/files/{fid}/download", headers=other_h).status_code == 404
    assert client.get(f"{API}/evaluations/{eid}/files/{fid}/download").status_code == 401

    # filtre statut
    pend = client.get(f"{API}/evaluations?status=pending", headers=evaluator).json()
    assert all(e["status"] == "pending" for e in pend)

    # admin only
    assert client.get(f"{API}/admin/stats", headers=company).status_code == 403
    assert client.get(f"{API}/admin/users", headers=evaluator).status_code == 403


def test_admin(client, admin, company):
    stats = client.get(f"{API}/admin/stats", headers=admin).json()
    assert stats["total_evaluations"] > 0 and stats["total_users"] >= 3
    assert "company" in stats["users_by_role"] and stats["recent_activity"] and stats["top_companies"]
    users = client.get(f"{API}/admin/users", headers=admin).json()
    assert {"company@test.com", "admin@test.com"} <= {u["email"] for u in users}

    created = client.post(f"{API}/admin/users", headers=admin, json={
        "full_name": "Eva Lua", "email": "eva@test.com", "password": "123456", "role": "evaluator"})
    assert created.status_code == 201
    uid = created.json()["id"]
    assert client.patch(f"{API}/admin/users/{uid}", headers=admin, json={"is_active": False}).json()["is_active"] is False
    assert client.post(f"{API}/auth/login", json={"email": "eva@test.com", "password": "123456"}).status_code == 403
    me_id = client.get(f"{API}/auth/me", headers=admin).json()["id"]
    assert client.patch(f"{API}/admin/users/{me_id}", headers=admin, json={"role": "company"}).status_code == 400

    ref = client.get(f"{API}/admin/referential", headers=company).json()  # lecture ouverte aux connectés
    assert len(ref) == 15 and {r["category"] for r in ref} == {"Gouvernance", "RH", "Actifs", "Technique"}
    new = client.post(f"{API}/admin/referential", headers=admin, json={
        "code": "A.8.99", "title": "Exigence test", "description": "d", "category": "Technique"})
    assert new.status_code == 201
    rid = new.json()["id"]
    assert client.post(f"{API}/admin/referential", headers=admin, json={
        "code": "A.8.99", "title": "Dup", "category": "Technique"}).status_code == 409
    assert client.put(f"{API}/admin/referential/{rid}", headers=admin, json={
        "code": "A.8.99", "title": "Modifiée", "description": "d", "category": "Technique"}).json()["title"] == "Modifiée"
    assert client.post(f"{API}/admin/referential", headers=company, json={
        "code": "Z", "title": "no", "category": "Technique"}).status_code == 403
    assert client.delete(f"{API}/admin/referential/{rid}", headers=admin).status_code == 204


def test_failed_analysis(client, company, evaluator, monkeypatch):
    import app.tasks.analysis_task as task

    def boom(*a, **k):
        raise RuntimeError("PDF scanné : extraction impossible")

    monkeypatch.setattr(task, "run_ai_analysis", boom)
    eid = new_evaluation(client, company)["id"]
    client.post(f"{API}/evaluations/{eid}/analyze", headers=evaluator)
    det = client.get(f"{API}/evaluations/{eid}", headers=evaluator).json()
    assert det["status"] == "failed" and det["analysis"]["status"] == "failed"
    assert "extraction impossible" in det["analysis"]["error"]
    monkeypatch.undo()
    assert client.post(f"{API}/evaluations/{eid}/analyze", headers=evaluator).status_code == 202  # relance possible
