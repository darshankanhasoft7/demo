import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getModelToken } from '@nestjs/sequelize';
import { User } from './user.model';
import { getQueueToken } from '@nestjs/bull';
import * as bcrypt from 'bcrypt';

const mockQueue = {
  add: jest.fn(),
}


const mockUserModel = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService,
        {
          provide: getModelToken(User),
          useValue: mockUserModel
        },
        {
          provide: getQueueToken('user-queue'),
          useValue: mockQueue
        },

      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create user and add job to queue', async () => {
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashedPass' as never);

    const mockUser = {
      id: 1,
      email: 'test@mail.com',
      name: 'Test',
    };

    mockUserModel.create.mockResolvedValue(mockUser);

    const result = await service.create({
      name: 'Test',
      email: 'test@mail.com',
      password: '123456',
    });

    expect(bcrypt.hash).toHaveBeenCalled();
    expect(mockUserModel.create).toHaveBeenCalled();
    expect(mockQueue.add).toHaveBeenCalled();
    expect(result).toEqual(mockUser);
  });

  it('should find all users', async () => {
    const mockUsers = [
      {
        id: 1,
        email: 'test@mail.com',
        name: 'Test',
      },
      {
        id: 2,
        email: 'test2@mail.com',
        name: 'Test2',
      }
    ];

    mockUserModel.findAll.mockResolvedValue(mockUsers);

    const result = await service.findAll();

    expect(mockUserModel.findAll).toHaveBeenCalled();
    expect(result).toEqual(mockUsers);
  });

  it('should find user by id', async () => {
    const mockUser = {
      id: 1,
      email: 'test@mail.com',
      name: 'Test',
    };

    mockUserModel.findOne.mockResolvedValue(mockUser);

    const result = await service.findOne(1);

    expect(mockUserModel.findOne).toHaveBeenCalled();
    expect(result).toEqual(mockUser);
  });

  it('update user', async () => {
    const mockUser = {
      id: 1,
      email: 'test@mail.com',
      name: 'Test',
    };

    mockUserModel.update.mockResolvedValue([1]);

    const result = await service.update(1, {
      name: 'Test2',
      email: 'test2@mail.com'
    });

    expect(mockUserModel.update).toHaveBeenCalled();
    expect(result).toEqual([1]);
  });
});