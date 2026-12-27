import { Component, EventEmitter, Output } from '@angular/core';
import { Observable, of } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';
import { AttachmentService } from '../../../../services/attachment.service';
import { TypeEnum } from '../../../../../core/enums';

@Component({
  selector: 'app-upload-multiple-attachment',
  templateUrl: './upload-multiple-attachment.component.html',
  standalone: false,
})
export class UploadMultipleAttachmentComponent {
  @Output() public uploaded = new EventEmitter<void>();

  protected files: File[] = [];
  protected uploading = false;

  private readonly _attachmentService: AttachmentService;

  constructor(attachmentService: AttachmentService) {
    this._attachmentService = attachmentService;
  }

  protected onSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.files = [...this.files, ...Array.from(input.files)];
    input.value = '';
  }

  protected onRemove(index: number): void {
    this.files = this.files.filter((_, i) => i !== index);
  }

  public upload$(type: TypeEnum, typeId: number): Observable<any> {
    if (!this.files.length) return of(null);

    this.uploading = true;
    return this._attachmentService.uploadMultiple(type, typeId, this.files).pipe(
      tap(() => {
        this.files = [];
        this.uploaded.emit();
      }),
      finalize(() => (this.uploading = false)),
    );
  }
}