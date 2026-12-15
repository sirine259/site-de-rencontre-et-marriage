import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { ChatComponent } from './chat/chat.component';
import { EmojiPickerComponent } from '../../shared/components/emoji-picker/emoji-picker.component';

const routes: Routes = [
  { path: ':conversationId', component: ChatComponent },
  { path: '', component: ChatComponent }
];

@NgModule({
  declarations: [ChatComponent, EmojiPickerComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class ChatModule { }
