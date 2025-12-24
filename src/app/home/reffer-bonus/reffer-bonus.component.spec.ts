import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefferBonusComponent } from './reffer-bonus.component';

describe('RefferBonusComponent', () => {
  let component: RefferBonusComponent;
  let fixture: ComponentFixture<RefferBonusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefferBonusComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefferBonusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
