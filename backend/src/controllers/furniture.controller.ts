import { Request, Response } from 'express';
import { furnitureService } from '../services/furniture.service';
import { exportService } from '../services/export.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { ExportFurnitureInput, ListFurnitureQuery } from '../validators/furniture.validators';

function getUploadedFilenames(req: Request): string[] {
  const files = req.files as Express.Multer.File[] | undefined;
  return files?.map((f) => f.filename) ?? [];
}

export const furnitureController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await furnitureService.list(req.query as unknown as ListFurnitureQuery);
    res.json(result);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const furniture = await furnitureService.getById(Number(req.params.id));
    res.json(furniture);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const furniture = await furnitureService.create(
      req.body,
      getUploadedFilenames(req),
      req.user!
    );
    res.status(201).json(furniture);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const furniture = await furnitureService.update(
      Number(req.params.id),
      req.body,
      getUploadedFilenames(req),
      req.user!
    );
    res.json(furniture);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await furnitureService.remove(Number(req.params.id), req.user!);
    res.json(result);
  }),

  /**
   * Export the selected furniture. Accepts explicit ids / category ids from
   * the export picker, plus the usual filters, in the request body.
   */
  exportFile: asyncHandler(async (req: Request, res: Response) => {
    const input = req.body as ExportFurnitureInput;
    const { format, ...filters } = input;
    const query = filters as unknown as ListFurnitureQuery;

    if (format === 'docx') {
      const buffer = await exportService.furnitureToWord(query);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', 'attachment; filename="catalog.docx"');
      res.send(buffer);
      return;
    }

    if (format === 'pdf') {
      const buffer = await exportService.furnitureToPdf(query);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="catalog.pdf"');
      res.send(buffer);
      return;
    }

    const buffer = await exportService.furnitureToExcel(query);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="inventory.xlsx"');
    res.send(buffer);
  }),

  /** Legacy GET export (Excel only), kept for backwards compatibility. */
  exportExcel: asyncHandler(async (req: Request, res: Response) => {
    const buffer = await exportService.furnitureToExcel(
      req.query as unknown as ListFurnitureQuery
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="inventory.xlsx"');
    res.send(buffer);
  }),
};
