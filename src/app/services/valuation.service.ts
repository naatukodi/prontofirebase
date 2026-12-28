// src/app/services/valuation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs'; // ✅ ADD 'of'
import { catchError, map } from 'rxjs/operators';    
import { VehicleDetails } from '../models/VehicleDetails';
import { WorkflowService } from '../services/workflow.service';
import { environment } from '../../environments/environment';
import { FinalReport } from '../models/final-report.model';

import { 
  VehicleDuplicateCheckResponse, 
  ExistingVehicleRecord 
} from '../models/vehicle-duplicate-check.interface';
import { MarketRange } from '../models/ValuationEstimate';

@Injectable({
  providedIn: 'root'
})
export class ValuationService {
  private readonly baseUrl = environment.apiBaseUrl + 'valuations';

  constructor(private http: HttpClient, private workflowService: WorkflowService) {}

  getVehicleDetails(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string
  ): Observable<VehicleDetails> {
    const url = `${this.baseUrl}/${valuationId}/vehicledetails`;
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http
      .get<VehicleDetails>(url, { params })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  updateVehicleDetails(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string,
    body: any
  ): Observable<any> {
    const url = `${this.baseUrl}/${valuationId}/vehicledetails`;
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http.put(url, body, { params })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  } 

  getVehicleDetailsWithRc(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string
  ): Observable<any> {
    const url = `${this.baseUrl}/${valuationId}/vehicledetails/with-rc`;
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http.get(url, { params })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  assignValuation(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string,
    name: string,
    phone: string,
    email: string,
    whatsapp: string
  ): Observable<void> {
    const url = `${this.baseUrl}/${valuationId}/valuationresponse/assignment`
      + `?valuationId=${encodeURIComponent(valuationId)}`
      + `&vehicleNumber=${encodeURIComponent(vehicleNumber)}`
      + `&applicantContact=${encodeURIComponent(applicantContact)}`
      + `&assignedTo=${encodeURIComponent(name)}`
      + `&assignedToPhoneNumber=${encodeURIComponent(phone)}`
      + `&assignedToEmail=${encodeURIComponent(email)}`
      + `&assignedToWhatsapp=${encodeURIComponent(whatsapp)}`;
    return this.http.post<void>(url, '');
  }

  /**
   * The case's human-readable reference, e.g. VG-519499-K.
   *
   * Idempotent on the server: it returns the stored value, or assigns one if the
   * background mint at registration has not landed yet. Safe to call on any page.
   */
  getReferenceNumber(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string
  ): Observable<string | null> {
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http
      .get<{ referenceNumber: string }>(`${this.baseUrl}/${valuationId}/reference`, { params })
      .pipe(
        map(r => r?.referenceNumber ?? null),
        // A missing reference must never block a page: every caller falls back to
        // showing nothing rather than an error.
        catchError(() => of(null))
      );
  }

  /**
   * The AI market range for a case.
   *
   * Cheap on the server unless the case has no stored range, in which case it
   * generates one. Pass force to discard the stored value and ask again.
   *
   * Null when the request failed. A search that found nothing answers without amounts.
   */
  getMarketRange(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string,
    force = false
  ): Observable<MarketRange | null> {
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact)
      .set('force', String(force));

    return this.http
      .get<MarketRange>(`${this.baseUrl}/${valuationId}/valuation`, { params })
      .pipe(catchError(() => of(null)));
  }

  getFinalReport(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string
  ): Observable<FinalReport> {
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    const url = `${this.baseUrl}/${valuationId}/valuationresponse/FinalReport`;
    return this.http.get<FinalReport>(url, { params });
  }

  // ✅ DUPLICATE CHECK METHOD (FIXED)
  /**
   * Check if vehicle number, engine number, or chassis number already exists in the system
   * @param vehicleNumber - Vehicle registration number
   * @param engineNumber - Engine number
   * @param chassisNumber - Chassis number (VIN)
   * @returns Observable with duplicate check response
   */
  checkDuplicateVehicle(
    vehicleNumber?: string,
    engineNumber?: string,
    chassisNumber?: string,
    excludeId?: string
  ): Observable<VehicleDuplicateCheckResponse> {
    let params = new HttpParams();

    if (vehicleNumber?.trim()) {
      params = params.set('vehicleNumber', vehicleNumber.trim());
    }
    if (engineNumber?.trim()) {
      params = params.set('engineNumber', engineNumber.trim());
    }
    if (chassisNumber?.trim()) {
      params = params.set('chassisNumber', chassisNumber.trim());
    }
    if (excludeId?.trim()) {
      params = params.set('excludeId', excludeId.trim());
    }

    // ✅ USE this.baseUrl (already includes /api/valuations)
    const url = `${this.baseUrl}/check-duplicate`;
    
    return this.http.get<VehicleDuplicateCheckResponse>(url, { params })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          console.error('Error checking duplicates:', err);
          // ✅ RETURN SAFE DEFAULT INSTEAD OF ERROR
          return of({
            isDuplicate: false,
            isVehicleNumberExists: false,
            isEngineNumberExists: false,
            isChassisNumberExists: false,
            totalDuplicatesFound: 0,
            messages: [],
            existingRecords: []
          });
        })
      );
  }

  /**
   * Runs the duplicate check for one case and records the outcome on it, so the
   * printed report can state what was found. The server reads engine and chassis
   * off the case itself, so this replaces the old fetch-details-then-check pair.
   */
  runCaseDedupe(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string
  ): Observable<VehicleDuplicateCheckResponse> {
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http.post<VehicleDuplicateCheckResponse>(
      `${this.baseUrl}/${valuationId}/dedupe`, null, { params });
  }

  assignUser(valuationId: string, userId: string): Observable<any> {
    const url = `${this.baseUrl}/${valuationId}/assign`;
    return this.http.post(url, { userId });
  }

  // Gallery page photo selection (chosen by QC, consumed by the PDF generator)
  getGalleryPhotoSelection(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string
  ): Observable<string[]> {
    const url = `${this.baseUrl}/${valuationId}/photos/gallery-selection`;
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http.get<string[]>(url, { params })
      .pipe(
        catchError(() => of([]))
      );
  }

  updateGalleryPhotoSelection(
    valuationId: string,
    vehicleNumber: string,
    applicantContact: string,
    selectedKeys: string[]
  ): Observable<string[]> {
    const url = `${this.baseUrl}/${valuationId}/photos/gallery-selection`;
    const params = new HttpParams()
      .set('vehicleNumber', vehicleNumber)
      .set('applicantContact', applicantContact);

    return this.http.put<string[]>(url, selectedKeys, { params });
  }
}
