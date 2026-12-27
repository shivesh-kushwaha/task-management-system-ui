import { Component, EventEmitter, Output } from '@angular/core';
import { Observable, of } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';
import { AttachmentService } from '../../../../services/attachment.service';
import { TypeEnum } from '../../../../../core/enums';

@Component({
    selector: 'app-upload-single-attachment',
    templateUrl: './upload-single-attachment.component.html',
    standalone: false,
})
export class UploadSingleAttachmentComponent {
    @Output() public uploaded = new EventEmitter<void>();

    protected file: File | null = null;
    protected uploading = false;

    private readonly _attachmentService: AttachmentService;

    constructor(attachmentService: AttachmentService) {
        this._attachmentService = attachmentService;
    }

    protected onSelect(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (!input.files?.length) return;

        this.file = input.files[0];
        input.value = '';
    }

    protected onRemove(): void {
        this.file = null;
    }

    public upload$(type: TypeEnum, typeId: number): Observable<any> {
        if (!this.file) return of(null);

        this.uploading = true;
        return this._attachmentService.uploadSingle(type, typeId, this.file).pipe(
            tap(() => {
                this.file = null;
                this.uploaded.emit();
            }),
            finalize(() => (this.uploading = false)),
        );
    }
}