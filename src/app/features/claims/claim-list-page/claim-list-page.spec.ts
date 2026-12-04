import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClaimListPage } from './claim-list-page';

describe('ClaimListPage', () => {
  let component: ClaimListPage;
  let fixture: ComponentFixture<ClaimListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClaimListPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ClaimListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
