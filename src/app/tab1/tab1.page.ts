import { Component } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { MidtermData } from '../midterm';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page {
  midtermData: MidtermData[] = [];
  userMessage: string = '';

  constructor(private router: Router) {}

  receiveData(data: MidtermData[]) {
    this.midtermData = data;
  }
  goToPage1(item: MidtermData) {
    console.log('Navigating with item:', item);
    console.log('Message:', this.userMessage);
    const navigationExtras: NavigationExtras = {
      queryParams: {
        item: JSON.stringify(item),
        message: this.userMessage,
      },
    };
    this.router.navigate(['/page1'], navigationExtras);
  }
}
