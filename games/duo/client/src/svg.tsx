import { memo } from "react";
/** Рисунок кодом: разметка приходит с нашего сервера из art.ts игры. Вещи и находки рисуются в поле 100x100. */
export const Svg = memo(({ s, vb = "0 0 100 100", cls, alt }: { s: string; vb?: string; cls?: string; alt?: string }) =>
  <svg className={cls ?? "pic"} viewBox={vb} preserveAspectRatio="xMidYMid slice" role={alt ? "img" : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} dangerouslySetInnerHTML={{ __html: s }} />);
