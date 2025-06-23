import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { User, UserSchema } from '../src/modules/user/user.model';
import { UserModule } from '../src/modules/user/user.module';

describe('UserModule (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        GraphQLModule.forRoot<ApolloDriverConfig>({
          driver: ApolloDriver,
          autoSchemaFile: true,
          playground: false,
        }),
        MongooseModule.forRoot(
          process.env.MONGODB_URI || 'mongodb://localhost:27017/test',
        ),
        MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
        UserModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GraphQL Queries', () => {
    it('should query users with pagination', () => {
      const query = `
        query GetUsers($filters: FilterInput) {
          users(filters: $filters) {
            edges {
              node {
                _id
                emailAddress
                firstName
                lastName
                role
                username
              }
            }
            pageInfo {
              hasNextPage
              hasPreviousPage
            }
            totalCount
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query,
          variables: {
            filters: {
              first: 10,
            },
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(res.body.data.users).toBeDefined();
          expect(Array.isArray(res.body.data.users.edges)).toBe(true);
        });
    });

    it('should query a single user by id', () => {
      const query = `
        query GetUser($id: String!) {
          user(_id: $id) {
            _id
            emailAddress
            firstName
            lastName
            role
            username
            createdAt
            updatedAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query,
          variables: {
            id: 'user_123',
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(res.body.data.user).toBeDefined();
        });
    });
  });

  describe('GraphQL Mutations', () => {
    it('should create a new user', () => {
      const mutation = `
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            _id
            emailAddress
            firstName
            lastName
            role
            username
            createdAt
          }
        }
      `;

      const createUserInput = {
        emailAddress: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        username: 'johndoe',
        role: 'user',
      };

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: mutation,
          variables: {
            input: createUserInput,
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(res.body.data.createUser).toBeDefined();
          expect(res.body.data.createUser.emailAddress).toBe(
            createUserInput.emailAddress,
          );
        });
    });

    it('should update an existing user', () => {
      const mutation = `
        mutation UpdateUser($id: String!, $input: UpdateUserInput!) {
          updateUser(id: $id, input: $input) {
            _id
            firstName
            lastName
            emailAddress
            updatedAt
          }
        }
      `;

      const updateUserInput = {
        firstName: 'Jane',
        lastName: 'Smith',
        emailAddress: 'jane@example.com',
      };

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: mutation,
          variables: {
            id: 'user_123',
            input: updateUserInput,
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(res.body.data.updateUser).toBeDefined();
        });
    });

    it('should delete a user', () => {
      const mutation = `
        mutation DeleteUser($id: String!) {
          deleteUser(id: $id)
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: mutation,
          variables: {
            id: 'user_456',
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(typeof res.body.data.deleteUser).toBe('boolean');
        });
    });
  });

  describe('Validation', () => {
    it('should validate email format', () => {
      const mutation = `
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            _id
            emailAddress
          }
        }
      `;

      const invalidInput = {
        emailAddress: 'invalid-email',
        password: 'password123',
        confirmPassword: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      };

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: mutation,
          variables: {
            input: invalidInput,
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors.length).toBeGreaterThan(0);
        });
    });

    it('should validate password length', () => {
      const mutation = `
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            _id
            emailAddress
          }
        }
      `;

      const invalidInput = {
        emailAddress: 'test@example.com',
        password: '123',
        confirmPassword: '123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      };

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: mutation,
          variables: {
            input: invalidInput,
          },
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors.length).toBeGreaterThan(0);
        });
    });
  });
});
