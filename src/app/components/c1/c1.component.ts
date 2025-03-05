import { Component, EventEmitter, Output } from '@angular/core';
import { MidtermData } from '../../midterm';
import { DataService } from '../../data.service';

@Component({
  selector: 'app-c1',
  templateUrl: './c1.component.html',
  styleUrls: ['./c1.component.scss'],
  standalone: false,
})
export class C1Component {
  @Output() dataEvent = new EventEmitter<MidtermData[]>();

  constructor(private dataService: DataService) {}

  getData() {
    const data = this.dataService.getData();
    this.dataEvent.emit(data);
  }
}
