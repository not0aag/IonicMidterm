import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { ItemFormModalComponent } from './item-form-modal.component';

describe('ItemFormModalComponent', () => {
  let component: ItemFormModalComponent;
  let fixture: ComponentFixture<ItemFormModalComponent>;
  let modalCtrl: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    modalCtrl = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    modalCtrl.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      declarations: [ItemFormModalComponent],
      imports: [IonicModule.forRoot(), FormsModule],
      providers: [{ provide: ModalController, useValue: modalCtrl }],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('blocks save when the name is empty', () => {
    component.name = '';
    component.save();
    expect(component.errors.name).toContain('required');
    expect(modalCtrl.dismiss).not.toHaveBeenCalled();
  });

  it('saves a valid draft', () => {
    component.name = 'Notebook';
    component.description = 'Daily notes';
    component.tagsText = 'alpha, beta';
    component.save();
    expect(modalCtrl.dismiss).toHaveBeenCalled();
    const draft = modalCtrl.dismiss.calls.mostRecent().args[0] as { name: string; tags: string[] };
    expect(draft.name).toBe('Notebook');
    expect(draft.tags).toEqual(['alpha', 'beta']);
  });
});
