import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Observable, of, take } from 'rxjs';
import { UploadSingleAttachmentComponent } from '../../upload/single/upload-single-attachment.component';
import { TypeEnum } from '../../../../../core/enums';
import { AppUtil } from '../../../../../core/utils/app.util';
import { IGetAttachmentDto } from '../../../../dtos';
import { AttachmentService } from '../../../../services';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-manage-single-attachment',
    templateUrl: './manage-single-attachment.component.html',
    standalone: false,
})
export class ManageSingleAttachmentComponent implements OnChanges {
    @Input() public attachment: IGetAttachmentDto | null = null;
    @Input() public canShowUploadAndRemoveButton: boolean = false;
    @Output() public uploaded = new EventEmitter<void>();

    protected readonly AppUtil = AppUtil;

    protected item: IGetAttachmentDto | null = null;

    @ViewChild(UploadSingleAttachmentComponent) uploadSingleAttachmentComponent?: UploadSingleAttachmentComponent;

    constructor(private readonly _attachmentService: AttachmentService,
        private readonly _cdr: ChangeDetectorRef,
        private readonly _toastr: ToastrService,
    ) { }

    public ngOnChanges(changes: SimpleChanges): void {
        if (changes['attachment']) {
            this.item = this.attachment ?? null;
        }
    }

    public onDeleteFile(item: IGetAttachmentDto): void {
        if (item?.id > 0) {
            this._deleteAttachment(item);
        } else {
            this.item = null;
        }
    }

    public upload$(type: TypeEnum, typeId: number): Observable<any> {
        return this.uploadSingleAttachmentComponent
            ? this.uploadSingleAttachmentComponent.upload$(type, typeId)
            : of(null);
    }

    private _deleteAttachment(item: IGetAttachmentDto): void {
        this._attachmentService.deleteSingle(item.id).pipe(take(1)).subscribe({
            next: () => {
                this.item = null;
                this._toastr.success("Attachment has been deleted Successfully");
                this._cdr.detectChanges();
            },
            error: (err: HttpErrorResponse) => {
                this._toastr.error(err.error?.message);
                this._cdr.detectChanges();
            }
        });
    }
}