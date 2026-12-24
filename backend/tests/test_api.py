EXPENSE = {
    "title": "Lunch",
    "amount": "150.50",
    "category": "Food",
    "spent_on": "2026-12-20",
}


def register_and_login(client, email="a@example.com", password="password123"):
    client.post("/auth/register", json={"email": email, "password": password})
    resp = client.post("/auth/login", data={"username": email, "password": password})
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def test_register_and_login(client):
    r = client.post(
        "/auth/register", json={"email": "a@example.com", "password": "password123"}
    )
    assert r.status_code == 201
    assert "hashed_password" not in r.json()

    r = client.post(
        "/auth/login", data={"username": "a@example.com", "password": "password123"}
    )
    assert r.status_code == 200
    assert "access_token" in r.json()


def test_duplicate_email_rejected(client):
    body = {"email": "a@example.com", "password": "password123"}
    client.post("/auth/register", json=body)
    assert client.post("/auth/register", json=body).status_code == 400


def test_wrong_password_rejected(client):
    register_and_login(client)
    r = client.post(
        "/auth/login", data={"username": "a@example.com", "password": "wrongpass1"}
    )
    assert r.status_code == 401


def test_expenses_require_login(client):
    assert client.get("/expenses").status_code == 401


def test_create_and_list_expense(client):
    headers = register_and_login(client)
    r = client.post("/expenses", json=EXPENSE, headers=headers)
    assert r.status_code == 201
    assert r.json()["title"] == "Lunch"

    r = client.get("/expenses", headers=headers)
    assert len(r.json()) == 1


def test_invalid_amount_rejected(client):
    headers = register_and_login(client)
    bad = {**EXPENSE, "amount": "-5"}
    assert client.post("/expenses", json=bad, headers=headers).status_code == 422


def test_update_and_delete_expense(client):
    headers = register_and_login(client)
    expense_id = client.post("/expenses", json=EXPENSE, headers=headers).json()["id"]

    r = client.put(f"/expenses/{expense_id}", json={"amount": "200"}, headers=headers)
    assert r.status_code == 200
    assert float(r.json()["amount"]) == 200
    assert r.json()["title"] == "Lunch"

    assert client.delete(f"/expenses/{expense_id}", headers=headers).status_code == 204
    assert client.get(f"/expenses/{expense_id}", headers=headers).status_code == 404


def test_users_cannot_see_each_others_expenses(client):
    a = register_and_login(client, "a@example.com")
    b = register_and_login(client, "b@example.com")
    expense_id = client.post("/expenses", json=EXPENSE, headers=a).json()["id"]

    assert client.get("/expenses", headers=b).json() == []
    assert client.get(f"/expenses/{expense_id}", headers=b).status_code == 404
    assert client.delete(f"/expenses/{expense_id}", headers=b).status_code == 404


def test_summary_endpoint(client):
    headers = register_and_login(client)
    client.post("/expenses", json=EXPENSE, headers=headers)
    r = client.get("/analytics/summary", headers=headers)
    assert r.status_code == 200
    assert r.json()["expense_count"] == 1
    assert r.json()["top_category"] == "Food"