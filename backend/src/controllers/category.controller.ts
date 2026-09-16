import { Request, Response } from 'express';
import { categoryService } from '../services/category.service';
import { asyncHandler } from '../utils/asyncHandler';

export const categoryController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { search, page, limit, withCounts, temporary } = req.query as Record<string, unknown>;
    const result = await categoryService.list({
      search: search as string | undefined,
      temporary: temporary as 'true' | 'false' | undefined,
      page: page as number | undefined,
      limit: limit as number | undefined,
      withCounts: withCounts as boolean | undefined,
      paginate: true,
    });
    res.json(result);
  }),

  options: asyncHandler(async (req: Request, res: Response) => {
    const { search } = req.query as Record<string, unknown>;
    const options = await categoryService.options(search as string | undefined);
    res.json({ data: options });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const category = await categoryService.getById(Number(req.params.id));
    res.json(category);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const image = req.file ? req.file.filename : null;
    const category = await categoryService.create({ ...req.body, image }, req.user!);
    res.status(201).json(category);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const image = req.file ? req.file.filename : undefined;
    const category = await categoryService.update(
      Number(req.params.id),
      { ...req.body, image },
      req.user!
    );
    res.json(category);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await categoryService.remove(Number(req.params.id), req.user!);
    res.json(result);
  }),
};
