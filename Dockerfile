# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)

FROM ubuntu:24.04

ARG TARGETARCH
ARG BAZELISK_VERSION=v1.25.0
ARG USER_UID=1000
ARG USER_GID=1000

ENV DEBIAN_FRONTEND=noninteractive

COPY docker/apt-packages.txt /tmp/apt-packages.txt

RUN apt-get update && \
    grep -vE '^[[:space:]]*(#|$)' /tmp/apt-packages.txt | xargs apt-get install -y --no-install-recommends && \
    rm -rf /var/lib/apt/lists/* /tmp/apt-packages.txt

# Install Bazelisk for the target architecture (linux/amd64 or linux/arm64)
RUN set -eux; \
    case "${TARGETARCH}" in \
        amd64|arm64) ;; \
        *) echo "Unsupported TARGETARCH: ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/bazelbuild/bazelisk/releases/download/${BAZELISK_VERSION}/bazelisk-linux-${TARGETARCH}" \
        -o /usr/local/bin/bazel; \
    chmod +x /usr/local/bin/bazel

# Configure non-root user matching host UID/GID (Ubuntu 24.04 ships 'ubuntu' at UID 1000)
RUN set -eux; \
    if id -u ubuntu >/dev/null 2>&1; then userdel -r ubuntu; fi; \
    if ! getent group "${USER_GID}" >/dev/null 2>&1; then groupadd --gid "${USER_GID}" rabbit; fi; \
    useradd --uid "${USER_UID}" --gid "${USER_GID}" -m -s /bin/bash rabbit; \
    mkdir -p /workspace /home/rabbit/.cache/bazel; \
    chown -R "${USER_UID}:${USER_GID}" /workspace /home/rabbit

USER rabbit
WORKDIR /workspace
COPY --chown=rabbit:rabbit . /workspace
