import { v4 as uuid } from "uuid";

export const visitor = (req, res, next) => {
  let visitorId = req.cookies.visitorId;

  if (!visitorId) {
    visitorId = uuid();

    res.cookie("visitorId", visitorId, {
      httpOnly: true,
      secure: true,
      maxAge: 1000 * 60 * 60 * 24 * 30,
    });
  }

  req.visitorId = visitorId;
  next();
};
