import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from '../../components/components.module';
import { ItemStoreService } from '../../services/item-store.service';
import { SettingsService } from '../../services/settings.service';
import { StorageService } from '../../services/storage.service';
import { MemoryStorageService } from '../../testing/memory-storage';
import { ItemsPage } from './items.page';

describe('ItemsPage', () => {
  let fixture: ComponentFixture<ItemsPage>;
  let store: ItemStoreService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemsPage],
      imports: [IonicModule.forRoot(), ComponentsModule, RouterTestingModule],
      providers: [{ provide: StorageService, useClass: MemoryStorageService }],
    }).compileComponents();

    store = TestBed.inject(ItemStoreService);
    await TestBed.inject(SettingsService).load();
    await store.load();

    fixture = TestBed.createComponent(ItemsPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('renders seeded items automatically', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Item One');
    expect(text).toContain('Item Two');
    expect(text).toContain('Enter Message');
  });

  it('filters the list from search', async () => {
    const collection = fixture.debugElement.children[0].componentInstance as {
      onSearch: (value: string) => void;
      visibleItems: { name: string }[];
    };
    collection.onSearch('Field Notes');
    fixture.detectChanges();
    expect(collection.visibleItems.map((item) => item.name)).toEqual(['Field Notes']);
  });
});
