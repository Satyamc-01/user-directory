import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, forkJoin, combineLatest } from 'rxjs';
import { map, catchError, tap, finalize } from 'rxjs/operators';

interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string;
    username?: string;
    website?: string;
    company?: {
        name?: string;
        catchPhrase?: string;
    };
}

@Injectable({ providedIn: 'root' })
export class UserService {
    private readonly apiUrl = 'https://jsonplaceholder.typicode.com/users';
  private readonly postsUrl = 'https://jsonplaceholder.typicode.com/posts';

    private usersSubject = new BehaviorSubject<User[]>([]);
    private loadingSubject = new BehaviorSubject<boolean>(false);
    private errorSubject = new BehaviorSubject<string | null>(null);
  private postsSubject = new BehaviorSubject<Post[]>([]);

    users$ = this.usersSubject.asObservable();
    loading$ = this.loadingSubject.asObservable();
    error$ = this.errorSubject.asObservable();
      posts$ = this.postsSubject.asObservable();


    constructor(private http: HttpClient) { }

    loadUsers(): void {
        if (this.usersSubject.value.length > 0) {
            return;
        }

        this.loadingSubject.next(true);
        this.errorSubject.next(null);

        this.http.get<User[]>(this.apiUrl).pipe(
            tap(users => {
                console.log('[UserService] API returned:', users);
            }),
            catchError(err => {
                console.error('[UserService] error', err);
                this.errorSubject.next('Failed to load users');
                return of([] as User[]);
            }),
            finalize(() => {
                this.loadingSubject.next(false);
            })
        )
            .subscribe(users => {
                this.usersSubject.next(users);
            });
    }

loadPosts(): void {
    if (this.postsSubject.value.length > 0) {
      return;
    }

    this.http.get<Post[]>(this.postsUrl).pipe(
      tap(posts => console.log('[UserService] posts API returned:', posts)),
      catchError(err => {
        console.error('[UserService] posts error', err);
        return of([] as Post[]);
      })
    ).subscribe(posts => {
      this.postsSubject.next(posts);
    });
  }


    getUserById(id: number): User | undefined {
        return this.usersSubject.value.find(u => u.id === id);
    }

     addUser(user: Omit<User, 'id'>): User {
    const current = this.usersSubject.value;
    const nextId = current.length
      ? Math.max(...current.map(u => u.id)) + 1
      : 1;

    const newUser: User = { id: nextId, ...user };
    this.usersSubject.next([...current, newUser]);
    return newUser;
  }

    updateUser(id: number, patch: Partial<User>): User | undefined {
        const current = this.usersSubject.value;
        const index = current.findIndex(u => u.id === id);
        if (index === -1) return undefined;

        const updated = { ...current[index], ...patch };
        const newList = [...current];
        newList[index] = updated;

        this.usersSubject.next(newList);
        return updated;
    }

     getUsersWithPostCounts(): Observable<(User & { postCount: number })[]> {
    // ensure data requested
    this.loadUsers();
    this.loadPosts();

    return combineLatest([this.users$, this.posts$]).pipe(
      map(([users, posts]) =>
        users.map(user => {
          const count = posts.filter(p => p.userId === user.id).length;
          return { ...user, postCount: count };
        })
      ),
      catchError(err => {
        console.error('[UserService] getUsersWithPostCounts error', err);
        return of([] as (User & { postCount: number })[]);
      })
    );
  }


    getPostsByUserId(userId: number) {
        return this.http.get<any[]>(
            `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
        );
    }

    searchUsers(term: string): Observable<User[]> {
        const trimmed = term.trim().toLowerCase();
        if (!trimmed) {
            return this.http.get<User[]>(this.apiUrl).pipe(
                catchError(err => {
                    console.error('[UserService] search error', err);
                    return of([] as User[]);
                })
            );
        }

        return this.http.get<User[]>(this.apiUrl).pipe(
            map(users =>
                users.filter(u =>
                    u.name.toLowerCase().includes(trimmed) ||
                    u.email.toLowerCase().includes(trimmed) ||
                    (u.username ?? '').toLowerCase().includes(trimmed)
                )
            ),
            catchError(err => {
                console.error('[UserService] search error', err);
                return of([] as User[]);
            })
        );
    }

    private selectedUserSubject = new BehaviorSubject<User | null>(null);
    selectedUser$ = this.selectedUserSubject.asObservable();

    setSelectedUser(user: User | null) {
        this.selectedUserSubject.next(user);
    }



}
