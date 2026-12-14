export interface ApiClientProps {
  readonly id: string;
  readonly label: string;
  /** تجزئة SHA-256 للمفتاح — لا يُخزن المفتاح الصريح أبدًا. */
  readonly keyHash: string;
  readonly createdAt: Date;
  readonly lastUsedAt?: Date;
}

/** كيان عميل API — شريك موثوق يُدخل تقارير مباشرة (مثل بوت صراف). */
export class ApiClient {
  private constructor(readonly props: ApiClientProps) {}

  static create(props: ApiClientProps): ApiClient {
    if (!/^[a-f0-9]{64}$/.test(props.keyHash)) {
      throw new Error('keyHash يجب أن يكون تجزئة SHA-256 سداسية عشرية (64 حرفًا)');
    }
    return new ApiClient(props);
  }

  get id(): string {
    return this.props.id;
  }

  get label(): string {
    return this.props.label;
  }

  get keyHash(): string {
    return this.props.keyHash;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get lastUsedAt(): Date | undefined {
    return this.props.lastUsedAt;
  }

  touch(usedAt: Date): ApiClient {
    return ApiClient.create({ ...this.props, lastUsedAt: usedAt });
  }
}
