import type { Timestamp } from "./common";

/** t_clerical_error (TB_504)。参考実装(一覧表示のみ、Dify等の外部連携は行わない)。 */
export interface ClericalError {
  id: string;
  caseId: string;
  sourceDocumentId?: string;
  registrationType: string;
  location: string;
  datetime: Timestamp;
  errorItem: string;
  errorType: string;
  content: string;
  errorDetails?: string;
  isCancel: boolean;
}
