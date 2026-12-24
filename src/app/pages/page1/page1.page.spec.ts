import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';
import { ItemStoreService } from '../../services/item-store.service';
import { StorageService } from '../../services/storage.service';
import { MemoryStorageService } from '../../testing/memory-storage';
import { Page1Page } from './page1.page';

describe('Page1Page', () => {
  it('redirects a legacy query-param item to /items/:id', async () => {
    const item = JSON.stringify({ id: 1, name: 'Item One', description: 'Description of Item One' });
    await TestBed.configureTestingModule({
      declarations: [Page1Page],
      imports: [IonicModule.forRoot(), RouterTestingModule],
      providers: [
        { provide: StorageService, useClass: MemoryStorageService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ item, message: 'Legacy note' }),
            },
          },
        },
      ],
    }).compileComponents();

    const store = TestBed.inject(ItemStoreService);
    await store.load();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    const fixture = TestBed.createComponent(Page1Page);
    await fixture.componentInstance.ngOnInit();

    expect(router.navigate).toHaveBeenCalledWith(['/items', '1'], { replaceUrl: true });
    expect(store.getById('1')?.notes.some((note) => note.body === 'Legacy note')).toBeTrue();
  });
});
