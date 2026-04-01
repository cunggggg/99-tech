import { Request, Response, NextFunction } from 'express';
import { ObjectSchema } from 'joi';

type ValidationTarget = 'body' | 'query' | 'params';

export const validate =
  (schema: ObjectSchema, target: ValidationTarget = 'body') =>
  (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
      return;
    }

    req[target] = value;
    next();
  };
