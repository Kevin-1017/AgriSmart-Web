import { get, post } from "../request";

export function login(params) {
  return post("/user/login", params);
}
