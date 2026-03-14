import { Request, Response, NextFunction } from "express";
import authenticate from "../src/api/v1/middleware/authenticate";
import { AuthenticationError } from "../src/api/v1/errors/errors";

jest.mock("../src/config/firebaseConfig", () => ({
  auth: {
    verifyIdToken: jest.fn(),
  },
}));

import { auth } from "../src/config/firebaseConfig";

describe("authenticate middleware (AAA)", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { headers: {} };
    res = { locals: {} };
    next = jest.fn();
  });

  it("1) should call next(AuthenticationError[TOKEN_NOT_FOUND]) when Authorization header missing", async () => {
    // Arrange
    req.headers = {};

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthenticationError);

    if (err instanceof AuthenticationError) {
      expect(err.code).toBe("TOKEN_NOT_FOUND");
    }
  });

  it("2) should call next(AuthenticationError[TOKEN_NOT_FOUND]) when Authorization header not Bearer", async () => {
    // Arrange
    req.headers = { authorization: "Basic abcdef" };

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthenticationError);

    if (err instanceof AuthenticationError) {
      expect(err.code).toBe("TOKEN_NOT_FOUND");
    }
  });

  it("3) should call auth.verifyIdToken with extracted token", async () => {
    // Arrange
    req.headers = { authorization: "Bearer valid-token" };
    (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
      uid: "u1",
      role: "admin",
    });

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    expect(auth.verifyIdToken).toHaveBeenCalledWith("valid-token");
  });

  it("4) should set res.locals.uid and res.locals.role when token valid", async () => {
    // Arrange
    req.headers = { authorization: "Bearer valid-token" };
    (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
      uid: "user123",
      role: "manager",
    });

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    expect(res.locals).toMatchObject({ uid: "user123", role: "manager" });
  });

  it("5) should call next() with no args when token valid", async () => {
    // Arrange
    req.headers = { authorization: "Bearer valid-token" };
    (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
      uid: "u1",
      role: "admin",
    });

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledWith();
  });

  it("6) should call next(AuthenticationError) when verifyIdToken rejects with normal Error", async () => {
    // Arrange
    req.headers = { authorization: "Bearer bad-token" };
    (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce(
      new Error("Invalid token")
    );

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthenticationError);

    if (err instanceof AuthenticationError) {
      expect(err.message).toContain("Unauthorized:");
    }
  });

  it("7) should use firebase error code when verifyIdToken error has code property", async () => {
    // Arrange
    req.headers = { authorization: "Bearer bad-token" };
    const e: any = new Error("Firebase invalid");
    e.code = "auth/invalid-id-token";
    (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce(e);

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthenticationError);

    if (err instanceof AuthenticationError) {
      expect(err.code).toBe("auth/invalid-id-token");
    }
  });

  it("8) should call next(AuthenticationError[TOKEN_INVALID]) when verifyIdToken rejects with non-Error", async () => {
    // Arrange
    req.headers = { authorization: "Bearer bad-token" };
    (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce("weird failure");

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthenticationError);

    if (err instanceof AuthenticationError) {
      expect(err.code).toBe("TOKEN_INVALID");
    }
  });

  it("9) should not set res.locals when token missing", async () => {
    // Arrange
    req.headers = {};

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    expect(res.locals).toEqual({});
  });

  it("10) should not call verifyIdToken when token missing", async () => {
    // Arrange
    req.headers = {};

    // Act
    await authenticate(req as Request, res as Response, next);

    // Assert
    expect(auth.verifyIdToken).not.toHaveBeenCalled();
  });
});