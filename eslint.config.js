// 이 패키지 자신의 lint 설정
import daracl from "./eslint/index.js";

export default daracl({ vue: false, html: false, browser: [], node: ["**"] });
