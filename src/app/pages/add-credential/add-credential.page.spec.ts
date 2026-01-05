import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddCredentialPage } from './add-credential.page';

describe('AddCredentialPage', () => {
  let component: AddCredentialPage;
  let fixture: ComponentFixture<AddCredentialPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AddCredentialPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
