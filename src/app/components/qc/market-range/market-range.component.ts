// market-range.component.ts
import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MarketRange, ValuationComparable } from '../../../models/ValuationEstimate';
import { ValuationService } from '../../../services/valuation.service';
import { hasMarketRange, noRangeReason } from '../../../shared/market-range';

/**
 * What similar vehicles sell for, shown to the reviewer before they set their own amount.
 *
 * The search starts when the AVO submits and can take a minute, so it is often still running
 * when QC opens. Asking for the range joins that search on the server and waits for it.
 */
@Component({
  selector: 'app-market-range',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './market-range.component.html',
  styleUrls: ['./market-range.component.scss']
})
export class MarketRangeComponent implements OnInit {
  private valuationSvc = inject(ValuationService);

  @Input({ required: true }) valuationId!: string;
  @Input({ required: true }) vehicleNumber!: string;
  @Input({ required: true }) applicantContact!: string;
  @Input() vehicle?: { make?: string; model?: string } | null;
  /** What the case already holds. */
  @Input() stored?: MarketRange | null;

  range: MarketRange | null = null;
  searching = false;
  /** The last request got no answer, so what is on screen is from before it. */
  failed = false;

  ngOnInit(): void {
    this.range = this.stored ?? null;
    if (!this.hasRange) this.search();
  }

  get hasRange(): boolean {
    return hasMarketRange(this.range);
  }

  get listings(): ValuationComparable[] {
    return this.range?.comparables ?? [];
  }

  get noRange(): string {
    return noRangeReason(this.range, this.vehicle);
  }

  /** Every new search costs money, so only the button forces one. */
  search(force = false): void {
    if (this.searching) return;
    this.searching = true;
    this.valuationSvc
      .getMarketRange(this.valuationId, this.vehicleNumber, this.applicantContact, force)
      .subscribe(answer => {
        this.searching = false;
        this.failed = !answer;
        if (answer) this.range = answer;
      });
  }
}
