import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import StoreFooter from './StoreFooter';
import PageLoading from './PageLoading';

export default function StoreLayout() {
  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
      <StoreFooter />
    </>
  );
}
