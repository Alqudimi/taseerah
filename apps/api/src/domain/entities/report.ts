import type {
  PricePayload,
  RatePayload,
  ReportStatus,
  ReportType,
  Submitter,
} from '@taseerah/shared';
import { InvalidTransitionError, ValidationError } from '../errors';

/** حمولة مميزة النوع — تمكّن التمييز الآمن بين حمولة صرف وحمولة سلعة دون تخمين. */
export type RateReportPayload = RatePayload & { readonly type: 'RATE' };
export type PriceReportPayload = PricePayload & { readonly type: 'PRICE' };
export type ReportPayload = RateReportPayload | PriceReportPayload;

export interface ReportProps {
  readonly id: string;
  readonly type: ReportType;
  readonly payload: ReportPayload;
  readonly status: ReportStatus;
  readonly submitter?: Submitter;
  readonly submittedAt: Date;
  readonly reviewedAt?: Date;
  readonly reviewNote?: string;
}

/**
 * كيان تقرير مجتمعي — غير قابل للتغيير (immutable).
 * دورة حياته: قيد المراجعة ← مقبول أو مرفوض، ولا يمكن تغيير القرار بعد إصداره،
 * وأي انتقال حالة يُنتج نسخة جديدة بدل تعديل الكيان الحالي.
 */
export class Report {
  private constructor(private readonly state: ReportProps) {}

  static create(props: ReportProps): Report {
    if (props.type !== props.payload.type) {
      throw new ValidationError('نوع التقرير لا يطابق نوع الحمولة');
    }
    if (props.status === 'PENDING') {
      if (props.reviewedAt !== undefined || props.reviewNote !== undefined) {
        throw new InvalidTransitionError('التقرير قيد المراجعة لا يملك قرارًا أو وقت مراجعة');
      }
    } else {
      if (props.reviewedAt === undefined) {
        throw new InvalidTransitionError('التقرير الذي صدر فيه قرار يجب أن يحمل وقت المراجعة');
      }
      if (props.status === 'REJECTED' && !props.reviewNote) {
        throw new InvalidTransitionError('التقرير المرفوض يجب أن يحمل ملاحظة توضح السبب');
      }
    }
    return new Report(props);
  }

  get id(): string {
    return this.state.id;
  }

  get type(): ReportType {
    return this.state.type;
  }

  get payload(): ReportPayload {
    return this.state.payload;
  }

  get status(): ReportStatus {
    return this.state.status;
  }

  get submitter(): Submitter | undefined {
    return this.state.submitter;
  }

  get submittedAt(): Date {
    return this.state.submittedAt;
  }

  get reviewedAt(): Date | undefined {
    return this.state.reviewedAt;
  }

  get reviewNote(): string | undefined {
    return this.state.reviewNote;
  }

  isPending(): boolean {
    return this.state.status === 'PENDING';
  }

  approve(reviewedAt: Date, note?: string): Report {
    this.ensurePending();
    return Report.create({
      ...this.state,
      status: 'APPROVED',
      reviewedAt,
      reviewNote: note,
    });
  }

  reject(reviewedAt: Date, note: string): Report {
    this.ensurePending();
    return Report.create({
      ...this.state,
      status: 'REJECTED',
      reviewedAt,
      reviewNote: note,
    });
  }

  private ensurePending(): void {
    if (this.state.status !== 'PENDING') {
      throw new InvalidTransitionError(
        `لا يمكن مراجعة تقرير بحالة «${this.state.status}» — القرار صدر مسبقًا`,
      );
    }
  }
}
