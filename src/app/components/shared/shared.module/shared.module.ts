// src/app/shared/shared.module.ts
import { NgModule } from '@angular/core';
import { MatExpansionModule }  from '@angular/material/expansion';
import { MatToolbarModule }    from '@angular/material/toolbar';
import { MatFormFieldModule }  from '@angular/material/form-field';
import { MatInputModule }      from '@angular/material/input';
import { MatButtonModule }     from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule }       from '@angular/material/icon';
import { MatCheckboxModule }   from '@angular/material/checkbox';
import { MatSelectModule }     from '@angular/material/select';
import { MatTabsModule }       from '@angular/material/tabs';
import { MatSnackBarModule }   from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';


import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  exports: [
    MatExpansionModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    // No MatNativeDateModule here: each page importing this module would get its
    // month-first date adapter instead of the day-first one main.ts provides, and
    // a typed 05-12-2026 would be saved as 12 May.
    MatDatepickerModule,
    MatIconModule,
    MatCheckboxModule,
    MatSelectModule,
    MatTabsModule,
    MatSnackBarModule,
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ]
})
export class SharedModule {}
