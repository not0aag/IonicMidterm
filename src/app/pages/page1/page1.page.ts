import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MidtermData } from '../../midterm';

@Component({
  selector: 'app-page1',
  templateUrl: './page1.page.html',
  styleUrls: ['./page1.page.scss'],
  standalone: false,
})
export class Page1Page implements OnInit {
  item: MidtermData | undefined;
  message: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    console.log('Page1 initialized');
    this.route.queryParams.subscribe((params) => {
      console.log('Query params received:', params);
      if (params && params['item']) {
        try {
          this.item = JSON.parse(params['item']);
          this.message = params['message'];
          console.log('Parsed item:', this.item);
          console.log('Message:', this.message);
        } catch (e) {
          console.error('Error parsing item:', e);
        }
      }
    });
  }
}
