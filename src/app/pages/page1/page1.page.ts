import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ItemStoreService } from '../../services/item-store.service';
import { parseLegacyItemParam, parseLegacyMessage } from '../../utils/legacy-params';

@Component({
  selector: 'app-page1',
  templateUrl: './page1.page.html',
  styleUrls: ['./page1.page.scss'],
  standalone: false,
})
export class Page1Page implements OnInit {
  status = 'Opening item…';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly store: ItemStoreService,
  ) {}

  async ngOnInit(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    const legacy = parseLegacyItemParam(params.get('item'));
    const message = parseLegacyMessage(params.get('message'));

    if (!legacy) {
      await this.router.navigate(['/tabs/items'], { replaceUrl: true });
      return;
    }

    if (!this.store.isReady()) {
      await this.store.load();
    }

    const item = await this.store.upsertLegacy(legacy, message);
    await this.router.navigate(['/items', item.id], { replaceUrl: true });
  }
}
