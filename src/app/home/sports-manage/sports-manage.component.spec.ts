import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SportsManageComponent } from './sports-manage.component';

describe('SportsManageComponent', () => {
  let component: SportsManageComponent;
  let fixture: ComponentFixture<SportsManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SportsManageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SportsManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
