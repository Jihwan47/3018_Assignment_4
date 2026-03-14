import request from "supertest";

jest.mock("../src/api/v1/middleware/authenticate", () => ({
  __esModule: true,
  default: (req: any, res: any, next: any) => next(),
}));

jest.mock("../src/api/v1/middleware/authorize", () => ({
  __esModule: true,
  default: (_opts: any) => (req: any, res: any, next: any) => next(),
}));

import app from "../src/app";

describe("Loan API basic endpoints (auth mocked)", () => {
  describe("Sanity", () => {
    test("runs test suite", () => {
      expect(true).toBe(true);
    });
  });

  describe("CRUD: /api/v1/loans", () => {
    test("POST /api/v1/loans - create loan (200 + successResponse)", async () => {
      const res = await request(app)
        .post("/api/v1/loans")
        .send({ applicant: "John Doe", amount: 5000 });

      expect(res.status).toBe(200);


      expect(res.body).toHaveProperty("data");
      expect(res.body.data.applicant).toBe("John Doe");
      expect(res.body.data.amount).toBe(5000);


      expect(res.body.data.id).toBeDefined();
    });

    test("GET /api/v1/loans - get all loans (200 + array)", async () => {
      const res = await request(app).get("/api/v1/loans");

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("data");
      expect(Array.isArray(res.body.data)).toBe(true);

      if ("count" in res.body) {
        expect(typeof res.body.count).toBe("number");
      }
    });

    test("GET /api/v1/loans/:id - get by id (200)", async () => {
      const createRes = await request(app)
        .post("/api/v1/loans")
        .send({ applicant: "Jane", amount: 8000 });

      const id = createRes.body.data.id;

      const res = await request(app).get(`/api/v1/loans/${id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(id);
      expect(res.body.data.applicant).toBe("Jane");
    });

    test("PUT /api/v1/loans/:id - update loan status (200)", async () => {
      const createRes = await request(app)
        .post("/api/v1/loans")
        .send({ applicant: "Alex", amount: 3000 });

      const id = createRes.body.data.id;

      const res = await request(app)
        .put(`/api/v1/loans/${id}`)
        .send({ id, status: "flagged" });

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(id);
      expect(res.body.data.status).toBe("flagged");
    });

    test("DELETE /api/v1/loans/:id - delete loan (200)", async () => {
      const createRes = await request(app)
        .post("/api/v1/loans")
        .send({ applicant: "Mike", amount: 1000 });

      const id = createRes.body.data.id;

      const res = await request(app).delete(`/api/v1/loans/${id}`);

      expect(res.status).toBe(200);

      if ("data" in res.body) {
        expect(res.body.data).toBeUndefined();
      }
    });

    test("GET /api/v1/loans/:id - not found returns 404 + errorResponse", async () => {
      const res = await request(app).get("/api/v1/loans/not-exist");

      expect(res.status).toBe(404);

      expect(res.body).toMatchObject({
        success: false,
        error: {
          message: "Loan application not found",
          code: "LOAN_NOT_FOUND",
        },
      });

      expect(res.body.timestamp).toBeDefined();
    });
  });
});