-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Apr 27, 2026 at 11:59 PM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ropa_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `attachments`
--

CREATE TABLE `attachments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `filename` varchar(255) NOT NULL,
  `original_name` varchar(255) NOT NULL,
  `mime_type` varchar(255) NOT NULL,
  `size` int(11) NOT NULL,
  `path` varchar(255) NOT NULL,
  `data_request_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `attachments`
--

INSERT INTO `attachments` (`id`, `filename`, `original_name`, `mime_type`, `size`, `path`, `data_request_id`, `created_at`, `updated_at`) VALUES
(1, 'kGOLe5kmgBlPrYgP0S68UZozVd0ldCGZJt2PMRrW.jpg', 'IP154.jpg', 'image/jpeg', 51479, 'attachments/2/kGOLe5kmgBlPrYgP0S68UZozVd0ldCGZJt2PMRrW.jpg', 2, '2026-04-26 15:51:43', '2026-04-26 15:51:43'),
(2, 'AFq24vlM3w00mU3oeoXmPcJcrgKx1Qd1PbGDzuGV.jpg', 'bunga.jpg', 'image/jpeg', 18269, 'attachments/3/AFq24vlM3w00mU3oeoXmPcJcrgKx1Qd1PbGDzuGV.jpg', 3, '2026-04-26 15:52:43', '2026-04-26 15:52:43');

-- --------------------------------------------------------

--
-- Table structure for table `comments`
--

CREATE TABLE `comments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `content` text NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `data_request_id` bigint(20) UNSIGNED NOT NULL,
  `parent_id` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `comments`
--

INSERT INTO `comments` (`id`, `content`, `user_id`, `data_request_id`, `parent_id`, `created_at`, `updated_at`) VALUES
(1, 'Are you sure this is not protected by copyright protection by other companies already implementing the idea?', 3, 1, NULL, '2026-04-26 14:54:25', '2026-04-26 14:54:25'),
(2, 'Don\'t we know that in software industry there is no copy right', 4, 1, 1, '2026-04-26 14:55:29', '2026-04-26 14:55:29'),
(3, 'So im now approving the idea', 3, 1, 2, '2026-04-26 14:56:13', '2026-04-26 14:56:13');

-- --------------------------------------------------------

--
-- Table structure for table `data_requests`
--

CREATE TABLE `data_requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `type` enum('concept','product') NOT NULL,
  `status` enum('pending','under_review','approved','rejected','needs_revision') NOT NULL DEFAULT 'pending',
  `is_public_comments` tinyint(1) NOT NULL DEFAULT 0,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `organisation_id` bigint(20) UNSIGNED NOT NULL,
  `approved_by` bigint(20) UNSIGNED DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `revision_feedback` text DEFAULT NULL,
  `dpo_viewed_at` timestamp NULL DEFAULT NULL,
  `dpo_viewed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `data_requests`
--

INSERT INTO `data_requests` (`id`, `title`, `description`, `type`, `status`, `is_public_comments`, `user_id`, `organisation_id`, `approved_by`, `approved_at`, `rejection_reason`, `revision_feedback`, `dpo_viewed_at`, `dpo_viewed_by`, `created_at`, `updated_at`) VALUES
(1, 'Kashagi', 'I want us to enable people to loan money from their already existing ecocash accounts, then they repay before stipulated times on certain intrest.', 'concept', 'approved', 0, 4, 1, 3, '2026-04-26 15:19:56', NULL, NULL, NULL, NULL, '2026-04-24 10:52:41', '2026-04-26 15:19:56'),
(2, 'I want new phone thats labelled econet', 'This phone will have good specs and will be advertised as our branded phone. Look at that inmage, its the phone that i want', 'product', 'under_review', 0, 4, 1, NULL, NULL, NULL, NULL, '2026-04-27 14:44:07', 3, '2026-04-26 15:22:08', '2026-04-27 14:44:07'),
(3, 'Customer care attention', 'Can we add more people who help people on customer care services', 'concept', 'approved', 0, 4, 1, 3, '2026-04-27 08:41:55', NULL, NULL, '2026-04-27 08:41:38', 3, '2026-04-26 15:52:42', '2026-04-27 08:41:55');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2026_04_24_093953_create_organisations_table', 1),
(2, '2014_10_12_000000_create_users_table', 2),
(3, '2014_10_12_100000_create_password_reset_tokens_table', 2),
(4, '2019_08_19_000000_create_failed_jobs_table', 2),
(5, '2019_12_14_000001_create_personal_access_tokens_table', 2),
(6, '2026_04_24_094042_create_data_requests_table', 2),
(7, '2026_04_24_094134_create_comments_table', 2),
(8, '2026_04_24_094225_create_attachments_table', 2),
(9, '2026_04_27_104029_add_dpo_viewed_columns_to_data_requests', 3);

-- --------------------------------------------------------

--
-- Table structure for table `organisations`
--

CREATE TABLE `organisations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `registration_number` varchar(255) NOT NULL,
  `industry` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organisations`
--

INSERT INTO `organisations` (`id`, `name`, `registration_number`, `industry`, `email`, `phone`, `address`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Econet Zimbabwe', 'RT2343', 'Telecoms', 'pr@econet.co.zw', '042345', '2nd Floor Joina City, 100 Julias Nyerere', 1, '2026-04-24 10:18:50', '2026-04-24 10:18:50'),
(2, 'ZIMRA', 'EWR4353', 'Tax', 'pr@zimra.co.zw', '263888765', '100 Leopold Takawira', 1, '2026-04-27 14:42:05', '2026-04-27 14:42:05');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\User', 1, 'auth-token', 'c09622ac84b19484bed52f53574cc25f7cd6d476c61d9b1141538598f4845fc5', '[\"*\"]', '2026-04-24 10:33:31', NULL, '2026-04-24 10:17:08', '2026-04-24 10:33:31'),
(2, 'App\\Models\\User', 1, 'auth-token', 'b706bd8231bcb66bf4d7766f0c704f67439db691281a8c10e39c9d94dd6eba07', '[\"*\"]', '2026-04-24 10:33:46', NULL, '2026-04-24 10:33:46', '2026-04-24 10:33:46'),
(3, 'App\\Models\\User', 1, 'auth-token', 'ce54a270ffd59decbf86f6bc47232bd8d56bafcf867c0faec6dfb97d0cb80580', '[\"*\"]', '2026-04-24 10:35:46', NULL, '2026-04-24 10:34:06', '2026-04-24 10:35:46'),
(4, 'App\\Models\\User', 1, 'auth-token', '80f24d7a7349a56d095ff360eeb8be949388be3f9c69f20289e69d7e370810ee', '[\"*\"]', '2026-04-24 10:38:40', NULL, '2026-04-24 10:37:08', '2026-04-24 10:38:40'),
(5, 'App\\Models\\User', 1, 'auth-token', '7bd214ffca4adfa085f495192b01e4b8e34b8986789e0694a02925da99b0416a', '[\"*\"]', '2026-04-24 10:39:36', NULL, '2026-04-24 10:38:43', '2026-04-24 10:39:36'),
(6, 'App\\Models\\User', 1, 'auth-token', 'f74b5968e0846cd583a8e36e280d1982a04cda968818de73aee28ee5e97605a3', '[\"*\"]', '2026-04-25 10:23:02', NULL, '2026-04-24 10:40:42', '2026-04-25 10:23:02'),
(7, 'App\\Models\\User', 1, 'auth-token', 'efe68486382af3e6072413b95792ae7f1de626ca66175cd01b7cee6fe4423227', '[\"*\"]', '2026-04-24 10:44:59', NULL, '2026-04-24 10:41:14', '2026-04-24 10:44:59'),
(8, 'App\\Models\\User', 2, 'auth-token', '291e576370635124315176713da6245cf08f43ba5ec9178fa9ed9a80a5e89fae', '[\"*\"]', '2026-04-24 10:50:54', NULL, '2026-04-24 10:49:20', '2026-04-24 10:50:54'),
(9, 'App\\Models\\User', 4, 'auth-token', 'f2cf639c3f1bd89e0fba902b66d087bfb15be53ca055f87e4f497db90914a8bf', '[\"*\"]', '2026-04-24 10:53:10', NULL, '2026-04-24 10:51:04', '2026-04-24 10:53:10'),
(10, 'App\\Models\\User', 3, 'auth-token', '74a389a73fbe8dae13cd5a128cd32175a2373417c61c1ee728827edef6dea72a', '[\"*\"]', '2026-04-24 11:29:41', NULL, '2026-04-24 10:53:30', '2026-04-24 11:29:41'),
(11, 'App\\Models\\User', 3, 'auth-token', '7bee905787dd6bf53bb1467c3600075909aa7ae53f61a6e2296c9f598f17cf62', '[\"*\"]', '2026-04-25 09:47:26', NULL, '2026-04-24 11:32:52', '2026-04-25 09:47:26'),
(12, 'App\\Models\\User', 3, 'auth-token', '4af58de25ecbec659f614eaffaaf765b74afeb343aa0d948b37690c0cb1f4411', '[\"*\"]', '2026-04-25 10:01:01', NULL, '2026-04-25 09:47:29', '2026-04-25 10:01:01'),
(13, 'App\\Models\\User', 3, 'auth-token', '6e6b4c066912301cccd9b6e27b2066289e45b4f2263f1ab93a1fa33b5f9eaebc', '[\"*\"]', '2026-04-25 10:04:26', NULL, '2026-04-25 10:01:04', '2026-04-25 10:04:26'),
(14, 'App\\Models\\User', 3, 'auth-token', '9e84d19815be63ee57445ac57a5ad0a7d0a3108500acfc1b40cc0644af6a5706', '[\"*\"]', '2026-04-25 10:09:17', NULL, '2026-04-25 10:05:26', '2026-04-25 10:09:17'),
(15, 'App\\Models\\User', 3, 'auth-token', '963f36608a10871e7ef0404c1cb60fd45e3415c3834167dafd5bb52573d8852a', '[\"*\"]', '2026-04-25 10:15:45', NULL, '2026-04-25 10:15:29', '2026-04-25 10:15:45'),
(16, 'App\\Models\\User', 3, 'auth-token', '1d2e3aa2d740c679809e340639aba14e69dbfad716a1f7cd8932f0a35794b45d', '[\"*\"]', NULL, NULL, '2026-04-25 10:18:21', '2026-04-25 10:18:21'),
(17, 'App\\Models\\User', 3, 'auth-token', '966ef2c274821416e4e8a39e9644e0688bf9683cd5bda16a8f6f6f7a91a8593a', '[\"*\"]', '2026-04-25 10:21:15', NULL, '2026-04-25 10:21:00', '2026-04-25 10:21:15'),
(18, 'App\\Models\\User', 3, 'auth-token', '5a50f9414c89666358df6a62f11d07f0670838655180241d267f9e5ef9b43af0', '[\"*\"]', '2026-04-25 10:23:38', NULL, '2026-04-25 10:23:25', '2026-04-25 10:23:38'),
(19, 'App\\Models\\User', 3, 'auth-token', '3e95575950a135a724cfc0a1f8ed16f8bc34086dd3243416dd362b7bdfb4f31f', '[\"*\"]', '2026-04-25 10:26:27', NULL, '2026-04-25 10:26:20', '2026-04-25 10:26:27'),
(20, 'App\\Models\\User', 3, 'auth-token', '7a21ca7931e074cc412490d42512a24aada4d89c98e71536373abd6ff16c4879', '[\"*\"]', '2026-04-25 10:49:23', NULL, '2026-04-25 10:42:00', '2026-04-25 10:49:23'),
(21, 'App\\Models\\User', 4, 'auth-token', 'cb8993c786cefc4ea5b881517b6486a0f55bcf5c610a1e8b53a27716fd690448', '[\"*\"]', '2026-04-25 21:27:32', NULL, '2026-04-25 10:49:48', '2026-04-25 21:27:32'),
(22, 'App\\Models\\User', 2, 'auth-token', 'b421460727eb461f57bc7d9f997e3dd2589ef1ad8e117b57e2ab99399a2e1811', '[\"*\"]', '2026-04-25 21:28:46', NULL, '2026-04-25 21:28:05', '2026-04-25 21:28:46'),
(23, 'App\\Models\\User', 5, 'auth-token', '464643c57f77833524bfb4cc2f39658cbae633706c281994a632631de9705209', '[\"*\"]', '2026-04-25 21:28:58', NULL, '2026-04-25 21:28:58', '2026-04-25 21:28:58'),
(24, 'App\\Models\\User', 3, 'auth-token', '3fee59cc1738d46dc0f5ce3e86911937472a0d92dd24c4b7a2ba33d4eda18e3f', '[\"*\"]', '2026-04-26 14:37:09', NULL, '2026-04-25 21:29:32', '2026-04-26 14:37:09'),
(25, 'App\\Models\\User', 3, 'auth-token', 'af7262aee32a622e0981c954716c037819234867169b9a9a403c3faf6fe6bea9', '[\"*\"]', '2026-04-26 14:49:24', NULL, '2026-04-26 14:48:11', '2026-04-26 14:49:24'),
(26, 'App\\Models\\User', 3, 'auth-token', '433bac433e99e0b15941bbcdbfd10e0a760f3cbb277c0538090c7f3d09ab5f2c', '[\"*\"]', '2026-04-26 14:54:25', NULL, '2026-04-26 14:53:28', '2026-04-26 14:54:25'),
(27, 'App\\Models\\User', 4, 'auth-token', 'c5dd66dc3605d76e835b9c33c21ff7dcceef90dece8cd2419578e287e9f831e6', '[\"*\"]', '2026-04-26 14:55:30', NULL, '2026-04-26 14:54:49', '2026-04-26 14:55:30'),
(28, 'App\\Models\\User', 3, 'auth-token', '68fc8500bca7f6d856f70a5f7c933e6d9727a60d3641be75d8652a522bf17c86', '[\"*\"]', '2026-04-26 15:10:57', NULL, '2026-04-26 14:55:52', '2026-04-26 15:10:57'),
(29, 'App\\Models\\User', 3, 'auth-token', '408b0f370269e9567b51314e8a90e16858b008d55955a569b842402ec76af514', '[\"*\"]', '2026-04-26 15:20:07', NULL, '2026-04-26 15:15:51', '2026-04-26 15:20:07'),
(30, 'App\\Models\\User', 4, 'auth-token', 'ce15517bc033dd500139157e469d58cace57603a9da00c0ba9996459bf4d7d88', '[\"*\"]', '2026-04-27 08:37:01', NULL, '2026-04-26 15:20:19', '2026-04-27 08:37:01'),
(31, 'App\\Models\\User', 3, 'auth-token', '92cf37f4f2bf0bea1d5976f5a6af7f5315b66c1b23da010c9d5f7af286248c41', '[\"*\"]', '2026-04-27 08:37:47', NULL, '2026-04-27 08:37:20', '2026-04-27 08:37:47'),
(32, 'App\\Models\\User', 3, 'auth-token', '2a5213ce7c1bb48bbb6bf1ecdf09b4bd0d2e8ac5d3486156288d3c92f01619a6', '[\"*\"]', '2026-04-27 08:39:10', NULL, '2026-04-27 08:39:00', '2026-04-27 08:39:10'),
(33, 'App\\Models\\User', 3, 'auth-token', '8fbc274e86344081d1e35edbfdaccf1eb2d5675f87458db9e93d6e7ed34a3cd4', '[\"*\"]', '2026-04-27 08:42:00', NULL, '2026-04-27 08:41:33', '2026-04-27 08:42:00'),
(34, 'App\\Models\\User', 1, 'auth-token', '65accae5a1ec5851ca80701e5cccfd70da69179d9a2933cfba349d94cca90e46', '[\"*\"]', '2026-04-27 14:42:33', NULL, '2026-04-27 14:41:04', '2026-04-27 14:42:33'),
(35, 'App\\Models\\User', 2, 'auth-token', '8247147b1901c8a554acafb2969766eab4d5a71179f8b6f777c2c2ac71f81b1f', '[\"*\"]', '2026-04-27 14:43:08', NULL, '2026-04-27 14:42:49', '2026-04-27 14:43:08'),
(36, 'App\\Models\\User', 4, 'auth-token', '06ac330f7b46acb53501558cbcdf80cd703d0b5be4184f8da7807cfd2a9392ef', '[\"*\"]', '2026-04-27 14:43:53', NULL, '2026-04-27 14:43:24', '2026-04-27 14:43:53'),
(37, 'App\\Models\\User', 3, 'auth-token', 'bf92c629a6167579dac58c24925d2a2605dea66cb48793eedcd81ef12595fc98', '[\"*\"]', '2026-04-27 14:44:23', NULL, '2026-04-27 14:44:01', '2026-04-27 14:44:23'),
(38, 'App\\Models\\User', 1, 'auth-token', '005e1ddadf74312de1567f1c62eab4774b030fcadba296d76e730ae51770202c', '[\"*\"]', '2026-04-27 14:44:53', NULL, '2026-04-27 14:44:52', '2026-04-27 14:44:53'),
(39, 'App\\Models\\User', 3, 'auth-token', 'cca43847dbf3ce8f8a63f0b1a0e097b4777f6b68a19f063320ec176a5cc423e2', '[\"*\"]', '2026-04-27 14:45:54', NULL, '2026-04-27 14:45:35', '2026-04-27 14:45:54'),
(40, 'App\\Models\\User', 3, 'auth-token', '0cd265d6e5c348960af1449bca4e22e2ca8e8e48dbb3e9e757f116b01f352b52', '[\"*\"]', '2026-04-27 19:35:04', NULL, '2026-04-27 19:34:59', '2026-04-27 19:35:04');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('super_admin','org_admin','staff','dpo') NOT NULL,
  `organisation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `organisation_id`, `email_verified_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Super Mandiwana', 'superadmin@ropa.com', '$2y$12$KEIcRdlEybBlIBuD7o268ORomwzZhmDYc2JJYuokvddRKZsSnLBDy', 'super_admin', NULL, NULL, NULL, '2026-04-24 07:55:10', '2026-04-24 07:55:10'),
(2, 'Daniel Chingoma', 'orgadmin@econet.co.zw', '$2y$12$W6fGeWDT7iM499/gBrGZNefmh9K56t8hbjnk7/CJDAmiJec2mBh9O', 'org_admin', 1, NULL, NULL, '2026-04-24 10:32:17', '2026-04-24 10:32:17'),
(3, 'Tapiwa Chinyerere', 'dpo@econet.co.zw', '$2y$12$972/B0y0xmeIqRX7bCEaFOhV1C18zBOhRsZOHYJX7Jw/.txANLlKe', 'dpo', 1, NULL, NULL, '2026-04-24 10:50:04', '2026-04-24 10:50:04'),
(4, 'Jack Madondo', 'staff1@econet.co.zw', '$2y$12$v7XN7CBcYRT/LYYutsru3.ubnwUayw8BqBqZVMNlJ010lJKr2dluq', 'staff', 1, NULL, NULL, '2026-04-24 10:50:54', '2026-04-24 10:50:54'),
(5, 'Stone Town', 'staff2@econet.co.zw', '$2y$12$rAlyltbk.YzY3RY1aeBwDebxS8AS5Iwi1BHh7Ssqn1SDkF0.45lD.', 'staff', 1, NULL, NULL, '2026-04-25 21:28:46', '2026-04-25 21:28:46');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `attachments`
--
ALTER TABLE `attachments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `attachments_data_request_id_foreign` (`data_request_id`);

--
-- Indexes for table `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `comments_user_id_foreign` (`user_id`),
  ADD KEY `comments_data_request_id_foreign` (`data_request_id`),
  ADD KEY `comments_parent_id_foreign` (`parent_id`);

--
-- Indexes for table `data_requests`
--
ALTER TABLE `data_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `data_requests_user_id_foreign` (`user_id`),
  ADD KEY `data_requests_organisation_id_foreign` (`organisation_id`),
  ADD KEY `data_requests_approved_by_foreign` (`approved_by`),
  ADD KEY `data_requests_dpo_viewed_by_foreign` (`dpo_viewed_by`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `organisations`
--
ALTER TABLE `organisations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `organisations_registration_number_unique` (`registration_number`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD KEY `users_organisation_id_foreign` (`organisation_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `attachments`
--
ALTER TABLE `attachments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `comments`
--
ALTER TABLE `comments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `data_requests`
--
ALTER TABLE `data_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `organisations`
--
ALTER TABLE `organisations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attachments`
--
ALTER TABLE `attachments`
  ADD CONSTRAINT `attachments_data_request_id_foreign` FOREIGN KEY (`data_request_id`) REFERENCES `data_requests` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `comments`
--
ALTER TABLE `comments`
  ADD CONSTRAINT `comments_data_request_id_foreign` FOREIGN KEY (`data_request_id`) REFERENCES `data_requests` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `comments_parent_id_foreign` FOREIGN KEY (`parent_id`) REFERENCES `comments` (`id`),
  ADD CONSTRAINT `comments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `data_requests`
--
ALTER TABLE `data_requests`
  ADD CONSTRAINT `data_requests_approved_by_foreign` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `data_requests_dpo_viewed_by_foreign` FOREIGN KEY (`dpo_viewed_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `data_requests_organisation_id_foreign` FOREIGN KEY (`organisation_id`) REFERENCES `organisations` (`id`),
  ADD CONSTRAINT `data_requests_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_organisation_id_foreign` FOREIGN KEY (`organisation_id`) REFERENCES `organisations` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
