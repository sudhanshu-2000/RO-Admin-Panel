import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LevelPriceComponent } from './level-price.component';

describe('LevelPriceComponent', () => {
  let component: LevelPriceComponent;
  let fixture: ComponentFixture<LevelPriceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LevelPriceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LevelPriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
