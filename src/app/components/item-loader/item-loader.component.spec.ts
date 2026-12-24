import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { ItemStoreService } from '../../services/item-store.service';
import { StorageService } from '../../services/storage.service';
import { MemoryStorageService } from '../../testing/memory-storage';
import { ItemLoaderComponent } from './item-loader.component';

describe('ItemLoaderComponent', () => {
  let fixture: ComponentFixture<ItemLoaderComponent>;
  let component: ItemLoaderComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemLoaderComponent],
      imports: [IonicModule.forRoot()],
      providers: [{ provide: StorageService, useClass: MemoryStorageService }],
    }).compileComponents();

    await TestBed.inject(ItemStoreService).load();
    fixture = TestBed.createComponent(ItemLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('emits store data through the original output event', async () => {
    const emitted: string[][] = [];
    component.dataEvent.subscribe((items) => emitted.push(items.map((item) => item.name)));
    await component.getData();
    expect(emitted[0]).toContain('Item One');
  });
});
