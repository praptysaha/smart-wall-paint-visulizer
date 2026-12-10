import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SavedDesigns } from './saved-designs';

describe('SavedDesigns', () => {
  let component: SavedDesigns;
  let fixture: ComponentFixture<SavedDesigns>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SavedDesigns],
    }).compileComponents();

    fixture = TestBed.createComponent(SavedDesigns);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
