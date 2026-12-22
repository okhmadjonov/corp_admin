/** API xatosi: backend `{ status, error, errors? }` formatida yoki demo bazadan */
export class ApiError extends Error {
  status: number;
  /** Validatsiya xatolari: { phoneNumber: ["..."] } */
  fields?: Record<string, string[]>;

  constructor(status: number, message: string, fields?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}
