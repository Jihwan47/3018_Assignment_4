import { Request, Response, NextFunction } from "express";
import isAuthorized from "../src/api/v1/middleware/authorize";
import { AuthorizationError } from "../src/api/v1/errors/errors";
import { AuthorizationOptions } from "../src/api/v1/models/authorizationOptions";

describe("isAuthorized middleware (AAA)", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    req = { params: {} };
    res = { locals: {} };
    next = jest.fn();
  });

  it("1) should call next() when role is in hasRole", () => {
    // Arrange
    (res.locals as any) = { uid: "u1", role: "admin" };
    const options: AuthorizationOptions = { hasRole: ["admin", "manager"] };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledWith();
  });

  it("2) should call next(AuthorizationError[ROLE_NOT_FOUND]) when role missing", () => {
    // Arrange
    (res.locals as any) = { uid: "u1" }; // role 없음
    const options: AuthorizationOptions = { hasRole: ["admin"] };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthorizationError);

    if (err instanceof AuthorizationError) {
      expect(err.code).toBe("ROLE_NOT_FOUND");
    }
  });

  it("3) should call next(AuthorizationError[INSUFFICIENT_ROLE]) when role not allowed", () => {
    // Arrange
    (res.locals as any) = { uid: "u1", role: "user" };
    const options: AuthorizationOptions = { hasRole: ["admin"] };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthorizationError);

    if (err instanceof AuthorizationError) {
      expect(err.code).toBe("INSUFFICIENT_ROLE");
    }
  });

  it("4) should allow same user when allowSameUser=true and req.params.id matches res.locals.uid", () => {
    // Arrange
    req.params = { id: "u1" };
    (res.locals as any) = { uid: "u1", role: undefined };
    const options: AuthorizationOptions = {
      hasRole: ["admin"],
      allowSameUser: true,
    };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledWith();
  });

  it("5) should NOT allow same user shortcut when allowSameUser=false", () => {
    // Arrange
    req.params = { id: "u1" };
    (res.locals as any) = { uid: "u1" };
    const options: AuthorizationOptions = {
      hasRole: ["admin"],
      allowSameUser: false,
    };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthorizationError);

    if (err instanceof AuthorizationError) {
      expect(err.code).toBe("ROLE_NOT_FOUND");
    }
  });

  it("6) should NOT allow same user when ids do not match (allowSameUser=true but uid!=id)", () => {
    // Arrange
    req.params = { id: "u2" };
    (res.locals as any) = { uid: "u1" };
    const options: AuthorizationOptions = {
      hasRole: ["admin"],
      allowSameUser: true,
    };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    const err: unknown = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AuthorizationError);

    if (err instanceof AuthorizationError) {
      expect(err.code).toBe("ROLE_NOT_FOUND");
    }
  });

  it("7) should allow manager when hasRole includes manager", () => {
    // Arrange
    (res.locals as any) = { uid: "u1", role: "manager" };
    const options: AuthorizationOptions = { hasRole: ["manager"] };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledWith();
  });

  it("8) should pass through thrown errors via next(error)", () => {
    // Arrange
    const options = { hasRole: undefined as any } as AuthorizationOptions;
    const mw = isAuthorized(options);
    (res.locals as any) = { uid: "u1", role: "admin" };

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });

  it("9) should prioritize allowSameUser shortcut even when role missing", () => {
    // Arrange
    req.params = { id: "u1" };
    (res.locals as any) = { uid: "u1" }; 
    const options: AuthorizationOptions = {
      hasRole: ["admin"],
      allowSameUser: true,
    };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledWith();
  });

  it("10) should call next() exactly once on allowed role", () => {
    // Arrange
    (res.locals as any) = { uid: "u1", role: "admin" };
    const options: AuthorizationOptions = { hasRole: ["admin"] };
    const mw = isAuthorized(options);

    // Act
    mw(req as Request, res as Response, next);

    // Assert
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});