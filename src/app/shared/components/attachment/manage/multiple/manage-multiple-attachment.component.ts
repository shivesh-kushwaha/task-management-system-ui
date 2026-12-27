import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Observable, of, take } from 'rxjs';
import { UploadMultipleAttachmentComponent } from '../../upload/multiple/upload-multiple-attachment.component';
import { TypeEnum } from '../../../../../core/enums';
import { AppUtil } from '../../../../../core/utils/app.util';
import { IGetAttachmentDto } from '../../../../dtos';
import { AttachmentService } from '../../../../services';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';


@Component({
    selector: 'app-manage-multiple-attachment',
    templateUrl: './manage-multiple-attachment.component.html',
    standalone: false,
})
export class ManageMultipleAttachmentComponent implements OnChanges {
    @Input() public attachments: IGetAttachmentDto[] = [];
    @Input() public canShowUploadAndRemoveButton: boolean = false;
    @Output() public uploaded = new EventEmitter<void>();

    protected readonly AppUtil = AppUtil;

    protected items: IGetAttachmentDto[] = [];

    @ViewChild(UploadMultipleAttachmentComponent) uploadMultipleAttachmentComponent?: UploadMultipleAttachmentComponent;

    constructor(private readonly _attachmentService: AttachmentService,
        private readonly _toastr: ToastrService,
        private readonly _cdr: ChangeDetectorRef
    ) { }

    public ngOnChanges(changes: SimpleChanges): void {
        if (changes['attachments']) {
            this.items = this.attachments ?? [];
        }
    }

    public onDeleteFile(item: IGetAttachmentDto): void {
        if (item?.id > 0) {
            this._deleteAttachment(item);
        } else {
            this._removeFromUi(item);
        }
    }

    public upload$(type: TypeEnum, typeId: number): Observable<any> {
        return this.uploadMultipleAttachmentComponent
            ? this.uploadMultipleAttachmentComponent.upload$(type, typeId)
            : of(null);
    }

    private _deleteAttachment(item: IGetAttachmentDto): void {
        this._attachmentService.deleteSingle(item.id).pipe(take(1)).subscribe({
            next: () => {
                this._removeFromUi(item);
                this._toastr.success("Attachment has been deleted Successfully");
                this._cdr.detectChanges();
            },
            error: (err: HttpErrorResponse) => {
                this._toastr.error(err.error?.message);
                this._cdr.detectChanges();
            }
        });
    }

    private _removeFromUi(item: IGetAttachmentDto): void {
        this.items = this.items.filter((x) => x.id !== item.id);
    }
}