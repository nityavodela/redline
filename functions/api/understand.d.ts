import { Env } from "../lib/http";
export interface PagesContext {
    request: Request;
    env: Env;
}
export declare function onRequestPost(context: PagesContext): Promise<Response>;
