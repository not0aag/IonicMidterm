import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';
import { ComponentsModule } from '../../components/components.module';
import { ItemStoreService } from '../../services/item-store.service';
import { StorageService } from '../../services/storage.service';
import { MemoryStorageService } from '../../testing/memory-storage';
import { ItemDetailPage } from './item-detail.page';

describe('ItemDetailPage', () => {
  let store: ItemStoreService;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  async function setup(id: string): Promise<ComponentFixture<ItemDetailPage>> {
    paramMap$ = new BehaviorSubject(convertToParamMap({ id }));
    await TestBed.configureTestingModule({
      declarations: [ItemDetailPage],
      imports: [IonicModule.forRoot(), FormsModule, ComponentsModule, RouterTestingModule],
      providers: [
        { provide: StorageService, useClass: MemoryStorageService },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
          },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(ItemStoreService);
    await store.load();
    const fixture = TestBed.createComponent(ItemDetailPage);
    fixture.detectChanges();
    return fixture;
  }

  it('shows an item by id', async () => {
    const fixture = await setup('1');
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Item One');
    expect(text).toContain('Description of Item One');
  });

  it('handles an unknown id', async () => {
    const fixture = await setup('missing');
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Item not found');
  });

  it('navigates back to the items tab', async () => {
    const fixture = await setup('missing');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    fixture.componentInstance.goBack();
    expect(router.navigate).toHaveBeenCalledWith(['/tabs/items']);
  });
});
