import { Injectable } from '@nestjs/common';
import { Request, Response } from 'express';
import { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAI } from 'openai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TrpcService {
  private openai: OpenAI;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    const apiKey = this.config.get<string>('OPENAI_API_KEY');
    this.openai = new OpenAI({
      apiKey: apiKey || 'dummy-key-for-development',
    });
  }

  createContext = ({ req, res }: CreateExpressContextOptions) => {
    return {
      prisma: this.prisma,
      openai: this.openai,
      req,
      res,
    };
  };
}
