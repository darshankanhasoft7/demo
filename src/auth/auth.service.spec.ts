import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { getModelToken } from '@nestjs/sequelize';
import { User } from 'src/users/user.model';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserModel = {
    findOne: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };


  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService, {
        provide: getModelToken(User),
        useValue: mockUserModel,
      },
        {
          provide: JwtService,
          useValue: mockJwtService,
        }],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should login', async () => {
    const mockUser = { id: 1, email: 'tst@gmail.com', password: 'hashedPass' }

    mockUserModel.findOne.mockResolvedValue(mockUser);
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    mockJwtService.sign.mockReturnValue('jwt-token');

    const result = await service.login('tst@gmail.com', 'hashedPass');

    expect(mockUserModel.findOne).toHaveBeenCalledWith({ where: { email: 'tst@gmail.com' } });
    expect(mockJwtService.sign).toHaveBeenCalledWith({ id: 1 });
    expect(result).toEqual({ accessToken: 'jwt-token', user: mockUser });
  });
});
