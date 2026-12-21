import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RedisService } from '../redis/redis.service.js';
import { CreateMovieDto } from './dto/create-movie.dto.js';
import { UpdateMovieDto } from './dto/update-movie.dto.js';
import { MovieEntity } from './entities/movie.entity.js';

const MOVIES_ALL_KEY = 'movies:all';
const MOVIES_TTL_SECONDS = 300; // 5 minutes
const movieKey = (id: number) => `movies:${id}`;

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(MovieEntity)
    private readonly movieRepository: Repository<MovieEntity>,
    private readonly redisService: RedisService,
  ) {}

  async create(createMovieDto: CreateMovieDto): Promise<MovieEntity> {
    const movie = this.movieRepository.create(createMovieDto);
    const saved = await this.movieRepository.save(movie);
    await this.redisService.del(MOVIES_ALL_KEY);
    return saved;
  }

  async findAll(): Promise<MovieEntity[]> {
    const cached = await this.redisService.getJson<MovieEntity[]>(MOVIES_ALL_KEY);
    if (cached) {
      return cached;
    }

    const movies = await this.movieRepository.find({
      order: { id: 'ASC' },
    });
    await this.redisService.setJson(MOVIES_ALL_KEY, movies, MOVIES_TTL_SECONDS);
    return movies;
  }

  async findOne(id: number): Promise<MovieEntity> {
    const key = movieKey(id);
    const cached = await this.redisService.getJson<MovieEntity>(key);
    if (cached) {
      return cached;
    }

    const movie = await this.movieRepository.findOneBy({ id });
    if (!movie) {
      throw new NotFoundException(`Movie #${id} not found`);
    }
    await this.redisService.setJson(key, movie, MOVIES_TTL_SECONDS);
    return movie;
  }

  async update(id: number, updateMovieDto: UpdateMovieDto): Promise<MovieEntity> {
    const movie = await this.findOne(id);
    Object.assign(movie, updateMovieDto);
    const saved = await this.movieRepository.save(movie);
    await this.redisService.del(MOVIES_ALL_KEY, movieKey(id));
    return saved;
  }

  async remove(id: number) {
    const movie = await this.findOne(id);
    await this.movieRepository.remove(movie);
    await this.redisService.del(MOVIES_ALL_KEY, movieKey(id));
    return { deleted: true, id };
  }
}
