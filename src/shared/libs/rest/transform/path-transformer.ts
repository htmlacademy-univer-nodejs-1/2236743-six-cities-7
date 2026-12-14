import { inject, injectable } from 'inversify';
import { DEFAULT_AVATAR_FILE, STATIC_FILES_ROUTE, STATIC_UPLOAD_ROUTE } from '../../../constants/index.js';
import { Component } from '../../../types/index.js';
import { Config, RestSchema } from '../../config/index.js';

const STATIC_RESOURCE_FIELDS = ['avatarPath'];
const ABSOLUTE_URL = /^https?:\/\//i;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

@injectable()
export class PathTransformer {
  constructor(
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {}

  public execute<T>(data: T): T {
    const stack: unknown[] = [data];

    while (stack.length > 0) {
      const current = stack.pop();

      if (!isObject(current)) {
        continue;
      }

      for (const [key, value] of Object.entries(current)) {
        if (isObject(value)) {
          stack.push(value);
        } else if (STATIC_RESOURCE_FIELDS.includes(key) && typeof value === 'string') {
          current[key] = this.getFileUrl(value);
        }
      }
    }

    return data;
  }

  private getFileUrl(fileName: string): string {
    if (ABSOLUTE_URL.test(fileName)) {
      return fileName;
    }

    const route = fileName === DEFAULT_AVATAR_FILE ? STATIC_FILES_ROUTE : STATIC_UPLOAD_ROUTE;
    return `http://${this.config.get('HOST')}:${this.config.get('PORT')}${route}/${fileName}`;
  }
}
