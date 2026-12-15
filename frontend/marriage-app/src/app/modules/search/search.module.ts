import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { SearchComponent } from './search/search.component';
import { ProfileCardComponent } from '../../shared/components/profile-card/profile-card.component';

const routes: Routes = [
  { path: '', component: SearchComponent }
];

@NgModule({
  declarations: [SearchComponent, ProfileCardComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class SearchModule { }
