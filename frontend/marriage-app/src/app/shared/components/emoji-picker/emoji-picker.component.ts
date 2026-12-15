import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-emoji-picker',
  template: `
    <div class="bg-base-100 border border-base-300 rounded-xl shadow-lg p-3 w-72 max-h-64 overflow-y-auto">
      <div class="flex gap-1 mb-2 border-b border-base-200 pb-2">
        <button *ngFor="let tab of tabs"
                class="btn btn-xs btn-ghost"
                [class.btn-active]="activeTab === tab.name"
                (click)="activeTab = tab.name">
          {{ tab.icon }}
        </button>
      </div>
      <div *ngIf="activeTab === 'smileys'">
        <p class="text-xs text-base-content/50 mb-1">Smileys & People</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of smileys" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
      <div *ngIf="activeTab === 'hearts'">
        <p class="text-xs text-base-content/50 mb-1">Coeurs & Amour</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of hearts" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
      <div *ngIf="activeTab === 'gestures'">
        <p class="text-xs text-base-content/50 mb-1">Gestes</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of gestures" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
      <div *ngIf="activeTab === 'objects'">
        <p class="text-xs text-base-content/50 mb-1">Objets</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of objects" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
      <div *ngIf="activeTab === 'food'">
        <p class="text-xs text-base-content/50 mb-1">Nourriture</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of food" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
      <div *ngIf="activeTab === 'nature'">
        <p class="text-xs text-base-content/50 mb-1">Nature</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of nature" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
      <div *ngIf="activeTab === 'flags'">
        <p class="text-xs text-base-content/50 mb-1">Drapeaux</p>
        <div class="grid grid-cols-8 gap-0.5">
          <button *ngFor="let e of flags" class="btn btn-ghost btn-xs p-0 text-lg leading-none hover:bg-base-200 rounded"
                  (click)="selectEmoji(e)">{{ e }}</button>
        </div>
      </div>
    </div>
  `
})
export class EmojiPickerComponent {
  @Output() emojiSelected = new EventEmitter<string>();

  activeTab = 'smileys';

  tabs = [
    { name: 'smileys', icon: '😊' },
    { name: 'hearts', icon: '❤️' },
    { name: 'gestures', icon: '👋' },
    { name: 'objects', icon: '🎁' },
    { name: 'food', icon: '🍕' },
    { name: 'nature', icon: '🌸' },
    { name: 'flags', icon: '🇲🇦' }
  ];

  smileys = [
    '😊', '😂', '🥰', '😍', '😘', '😋', '😎', '🤗',
    '😇', '🤩', '😋', '🥺', '😭', '🤣', '😏', '🙄',
    '😴', '🤯', '🥳', '😤', '😱', '🤔', '🤫', '🤭',
    '😈', '💀', '👻', '🤡', '👽', '🤖', '💩', '🥳'
  ];

  hearts = [
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🤎', '🖤',
    '🤍', '💔', '❤️‍🔥', '❤️‍🩹', '❣️', '💕', '💞', '💓',
    '💗', '💖', '💘', '💝', '💟', '💑', '💏', '👩‍❤️‍👨'
  ];

  gestures = [
    '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏',
    '✌️', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉',
    '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊',
    '🤛', '🤜', '👏', '🙌', '🫶', '👐', '🤲', '🤝'
  ];

  objects = [
    '🎁', '🎉', '🎊', '🎈', '🎀', '💍', '👑', '💎',
    '🌹', '🌺', '🌻', '🌼', '🌷', '💐', '🎵', '🎶',
    '📱', '💻', '📷', '🎬', '📚', '✈️', '🚗', '🏠',
    '💰', '⭐', '🌟', '✨', '🔥', '💯', '🏆', '🎯'
  ];

  food = [
    '🍕', '🍔', '🍟', '🌭', '🍿', '🧀', '🥚', '🍳',
    '🥞', '🧇', '🥓', '🍗', '🍖', '🥩', '🍝', '🍜',
    '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘',
    '🍥', '🥮', '🍡', '🍧', '🍨', '🍦', '🎂', '🍰'
  ];

  nature = [
    '🌸', '🌺', '🌻', '🌹', '🌷', '🌼', '🍀', '🌿',
    '🍃', '🌳', '🌴', '🌵', '🍄', '🌍', '🌙', '⭐',
    '☀️', '🌈', '☁️', '❄️', '🔥', '💧', '🌊', '🐾',
    '🦋', '🐝', '🐞', '🕊️', '🦜', '🐬', ' Whale', '🦈'
  ];

  flags = [
    '🇲🇦', '🇹🇳', '🇩🇿', '🇪🇬', '🇸🇦', '🇦🇪', '🇹🇷', '🇫🇷',
    '🇧🇪', '🇨🇦', '🇺🇸', '🇬🇧', '🇩🇪', '🇪🇸', '🇮🇹', '🇳🇱',
    '🇸🇳', '🇨🇮', '🇲🇱', '🇧🇫', '🇳🇪', '🇹🇩', '🇨🇲', '🇬🇳',
    '🇵🇸', '🇯🇴', '🇱🇧', '🇮🇶', '🇰🇼', '🇶🇦', '🇧🇭', '🇴🇲'
  ];

  selectEmoji(emoji: string): void {
    this.emojiSelected.emit(emoji);
  }
}
