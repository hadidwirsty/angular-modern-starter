import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  let fixture: ComponentFixture<StatusBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('label', 'Aktif');
    fixture.componentRef.setInput('tone', 'success');
    await fixture.whenStable();
  });

  it('renders label text and semantic tone class', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Aktif');
    expect(el.querySelector('span')?.className).toContain('bg-emerald-50');
  });
});
