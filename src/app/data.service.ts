import { Injectable } from '@angular/core';
import { MidtermData, MIDTERM_DATA } from './midterm';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  constructor() {}

  getData(): MidtermData[] {
    return MIDTERM_DATA;
  }
}
